import axios from "axios";
import * as cheerio from "cheerio";

export interface ScrapedPost {
    title: string;
    url: string | undefined;
}

export interface ScrapeResult {
    latestJobs: ScrapedPost[];
    results: ScrapedPost[];
    admitCards: ScrapedPost[];
    answerKeys: ScrapedPost[];
    admissions: ScrapedPost[];
    importantDocuments: ScrapedPost[];
}

export const scrape = async (): Promise<ScrapeResult> => {
    const { data } = await axios.get("https://sarkariresult.com.cm/", {
        headers: {
            "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        },
        timeout: 15000,
    });

    const $ = cheerio.load(data);

    const result: ScrapeResult = {
        latestJobs: [],
        results: [],
        admitCards: [],
        answerKeys: [],
        admissions: [],
        importantDocuments: [],
    };

    $("ul.wp-block-latest-posts__list").each((_, ul) => {
        const heading = $(ul)
            .prevAll("p, h2, h3, h4")
            .first()
            .text()
            .trim()
            .toLowerCase();

        const posts: ScrapedPost[] = [];

        $(ul)
            .find("a")
            .each((_, a) => {
                const title = $(a).text().trim();
                const url = $(a).attr("href");
                if (title) {
                    posts.push({ title, url });
                }
            });

        if (heading.includes("latest jobs") || heading.includes("job")) {
            result.latestJobs = posts;
        } else if (heading.includes("result")) {
            result.results = posts;
        } else if (heading.includes("admit")) {
            result.admitCards = posts;
        } else if (heading.includes("answer")) {
            result.answerKeys = posts;
        } else if (heading.includes("admission")) {
            result.admissions = posts;
        } else if (heading.includes("document") || heading.includes("important")) {
            result.importantDocuments = posts;
        }
    });

    return result;
};