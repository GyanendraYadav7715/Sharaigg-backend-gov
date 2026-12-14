import axios from "axios";
import * as cheerio from "cheerio";
import mongoose from "mongoose";
import { Notification } from "../models/notification.model.js";
import type { NotificationCategory } from "../models/notification.model.js";

const DEFAULT_HEADERS = {
    "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
};




const UNWANTED_URL_PATTERNS = [
    "whatsapp.com",
    "t.me",
    "telegram.me",
    "telegram.org",
    "play.google.com",
    "facebook.com",
    "instagram.com",
    "twitter.com",
    "x.com",
    "youtube.com",
    "izooto.com",
    "googlesyndication.com",
];

const UNWANTED_TEXT_KEYWORDS = [
    "whatsapp",
    "telegram",
    "sarkari result",
    "sarkariresult",
    "download app",
    "vocab app",
    "join our",
    "follow now",
    "latest posts",
    "related posts",
    "disclaimer",
    "privacy policy",
    "contact us",
    "candidates are advised to confirm",
    "छात्रो से ये अनुरोध किया जाता है",
    "interested candidates who wish to apply",
    "use the click here link",
    "visit the official website",
    "make sure to complete the application",
    "provides age relaxation",
];

const isUnwantedLink = (label: string, url: string): boolean => {
    const lowerLabel = label.toLowerCase();
    const lowerUrl = url.toLowerCase();

    if (UNWANTED_URL_PATTERNS.some((pattern) => lowerUrl.includes(pattern))) {
        return true;
    }

    if (UNWANTED_TEXT_KEYWORDS.some((kw) => lowerLabel.includes(kw))) {
        return true;
    }

    if (lowerUrl.includes("sarkariresult.com.cm") && !lowerUrl.includes("/wp-content/uploads/")) {
        return true;
    }

    return false;
};

const isUnwantedItem = (label: string, value: string = ""): boolean => {
    const text = `${label} ${value}`.toLowerCase();
    return UNWANTED_TEXT_KEYWORDS.some((kw) => text.includes(kw));
};

export const scrapeDetailPage = async (url: string, category: NotificationCategory = "job") => {
    const { data } = await axios.get(url, {
        headers: DEFAULT_HEADERS,
        timeout: 15000,
    });

    const $ = cheerio.load(data);

    // 1. Title
    const ogTitle = $('meta[property="og:title"]').attr("content");
    const firstPart = ogTitle ? ogTitle.split("|")[0] : "";
    const ogTitleStr = firstPart ? firstPart.trim() : "";
    let rawTitle =
        $("h1.entry-title, h1.gb-headline, h1").first().text().trim() ||
        ogTitleStr ||
        $("title").text().trim();
    const title = rawTitle.replace(/\|?\s*Sarkari Result™?/gi, "").trim();

    // 2. Post Date & Time
    let dateStr = $(".entry-date, time, .posted-on").first().text().trim();
    const timeStr = $(".custom-post-time").first().text().trim();
    if (timeStr && !dateStr.includes(timeStr)) {
        dateStr = `${dateStr} ${timeStr}`.trim();
    }

    // Container fallback selection for themes (Astra, Kadence, GeneratePress, etc.)
    const $container = $(".site-main, .content-area, article, .entry-content").first();

    // 3. Short Info
    let shortInfo = "";
    $(".short_Details, .short-info, p").each((_, p) => {
        const text = $(p).text().trim().replace(/\s+/g, " ");
        if (
            text.length > 40 &&
            !isUnwantedItem(text) &&
            !text.toLowerCase().startsWith("post date") &&
            !text.toLowerCase().includes("question:") &&
            !shortInfo
        ) {
            shortInfo = text;
        }
    });

    // 4. Featured Image URL
    const imageUrl =
        $('meta[property="og:image"]').attr("content") ||
        $container.find("img.aligncenter, img.wp-post-image, img").first().attr("src") ||
        "";

    // 5. Helper function for extracting structured lists (Important Dates, Application Fee, Age Limit)
    const extractListSection = (keyword: string) => {
        const items: { label: string; value: string }[] = [];
        const seenLabels = new Set<string>();

        $("*").each((_, el) => {
            const text = $(el).text().trim();
            const tag = el.type === "tag" && "name" in el ? (el as any).name.toLowerCase() : "";
            const isHeading = ["h1", "h2", "h3", "h4", "h5", "h6", "strong", "b"].includes(tag);

            if (isHeading && text.toLowerCase().includes(keyword.toLowerCase())) {
                const parent = $(el).closest("div.gb-container, div.gb-grid-column, td, div");
                parent.find("li").each((_, li) => {
                    const liText = $(li).text().trim().replace(/\s+/g, " ");
                    if (liText && !seenLabels.has(liText)) {
                        seenLabels.add(liText);
                        let label = liText;
                        let value = "";
                        if (liText.includes(":")) {
                            const colonIdx = liText.indexOf(":");
                            label = liText.substring(0, colonIdx).trim();
                            value = liText.substring(colonIdx + 1).trim();
                        }
                        if (!isUnwantedItem(label, value)) {
                            items.push({ label, value });
                        }
                    }
                });
            }
        });
        return items;
    };

    const importantDates = extractListSection("Important Dates");
    const applicationFee = extractListSection("Application Fee");
    const ageLimit = extractListSection("Age Limit");

    // 6. Extract FAQs / Important Questions
    const faqs: { question: string; answer: string }[] = [];
    $("li").each((_, li) => {
        const text = $(li).text().trim().replace(/\s+/g, " ");
        if (text.toLowerCase().startsWith("question:")) {
            const qText = text.replace(/^question:\s*/i, "");
            const nextLiText = $(li).next("li").text().trim().replace(/\s+/g, " ");
            const aText = nextLiText.toLowerCase().startsWith("answer:")
                ? nextLiText.replace(/^answer:\s*/i, "")
                : nextLiText;
            if (!isUnwantedItem(qText, aText)) {
                faqs.push({ question: qText, answer: aText });
            }
        }
    });

    // 7. Extract structured table data
    const tables: string[][][] = [];
    $container.find("table").each((_, tbl) => {
        const rows: string[][] = [];
        $(tbl).find("tr").each((_, tr) => {
            const row: string[] = [];
            let isRowUnwanted = false;
            $(tr).find("th, td").each((_, cell) => {
                const cellText = $(cell).text().trim().replace(/\s+/g, " ");
                if (isUnwantedItem(cellText)) {
                    isRowUnwanted = true;
                }
                if (cellText) row.push(cellText);
            });
            if (row.length > 0 && !isRowUnwanted) {
                rows.push(row);
            }
        });
        if (rows.length > 0) tables.push(rows);
    });

    // 8. Extract Important Links
    const importantLinks: { label: string; url: string; note?: string }[] = [];
    const seenLinkUrls = new Set<string>();

    $container.find("table tr").each((_, tr) => {
        const cells = $(tr).find("td, th");
        if (cells.length >= 2) {
            const firstCellText = $(cells[0]).text().trim().replace(/\s+/g, " ");
            const linkInSecondCell = $(cells[1]).find("a").first();
            if (linkInSecondCell.length > 0) {
                const href = linkInSecondCell.attr("href");
                const label = firstCellText || linkInSecondCell.text().trim();
                if (href && href.startsWith("http") && !seenLinkUrls.has(href) && !isUnwantedLink(label, href)) {
                    seenLinkUrls.add(href);
                    const note = $(cells[1]).find("p, span").not("a").text().trim().replace(/\s+/g, " ");
                    const linkItem: { label: string; url: string; note?: string } = {
                        label,
                        url: href,
                    };
                    if (note) {
                        linkItem.note = note;
                    }
                    importantLinks.push(linkItem);
                }
            }
        }
    });

    // Fallback links extractor
    if (importantLinks.length === 0) {
        $container.find("a").each((_, a) => {
            const label = $(a).text().trim();
            const href = $(a).attr("href");
            if (
                href &&
                label &&
                href.startsWith("http") &&
                !seenLinkUrls.has(href) &&
                !isUnwantedLink(label, href)
            ) {
                seenLinkUrls.add(href);
                importantLinks.push({ label, url: href });
            }
        });
    }

    // Clean HTML container before returning contentHtml
    const $cleanContainer = $container.clone();
    $cleanContainer.find(".social-buttons, .apply-button, ins.adsbygoogle, script, style, .naman_footer, .gb-container-d1f47294").remove();
    $cleanContainer.find("a").each((_, a) => {
        const href = $(a).attr("href") || "";
        const text = $(a).text().trim();
        if (isUnwantedLink(text, href)) {
            $(a).closest("tr, p, div").remove();
        }
    });

    const contentHtml = $cleanContainer.html()?.trim() || "";

    return {
        title,
        url,
        category,
        postDate: dateStr,
        shortInfo,
        imageUrl,
        importantDates,
        applicationFee,
        ageLimit,
        faqs,
        tables,
        importantLinks,
        contentHtml,
        scrapedAt: new Date(),
    };
};



export const scrapeAndSaveUrl = async (
    inputTitle?: string,
    targetUrl?: string,
    category: NotificationCategory = "job"
) => {
    if (!targetUrl) {
        throw new Error("URL is required for scraping");
    }

    const detail = await scrapeDetailPage(targetUrl, category);

    const now = new Date();
    const updateDate = now.toISOString();

    const finalTitle = inputTitle && inputTitle.trim() ? inputTitle.trim() : (detail.title || "Notification");

    const payload = {
        ...detail,
        title: finalTitle,
        updateDate,
        scrapedAt: now,
    };

    let savedRecord: any = payload;
    if (mongoose.connection.readyState === 1) {
        savedRecord = await Notification.findOneAndUpdate(
            { url: targetUrl },
            { $set: payload },
            { upsert: true, returnDocument: "after", runValidators: true }
        );
    }

    return savedRecord;
};


