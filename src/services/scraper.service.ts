import axios from "axios";
import * as cheerio from "cheerio";

export interface ScrapedPost {
    title: string;
    url: string;
    lastDate?: string;
    postDate?: string;
}

export interface HomeScrapeResult {
    trending: ScrapedPost[];
    latestJobs: ScrapedPost[];
    results: ScrapedPost[];
    admitCards: ScrapedPost[];
    answerKeys: ScrapedPost[];
    admissions: ScrapedPost[];
    syllabus: ScrapedPost[];
    tenthPassJobs: ScrapedPost[];
    outsourcingJobs: ScrapedPost[];
    importantDocuments: ScrapedPost[];
}

export type CategoryKey =
    | "latestJobs"
    | "admitCards"
    | "results"
    | "admissions"
    | "syllabus"
    | "answerKeys";

export const CATEGORY_ENDPOINTS: Record<CategoryKey, { url: string; title: string }> = {
    latestJobs: {
        url: "https://sarkariresult.com.cm/latest-jobs/",
        title: "Latest Jobs",
    },
    admitCards: {
        url: "https://sarkariresult.com.cm/admit-card/",
        title: "Admit Cards",
    },
    results: {
        url: "https://sarkariresult.com.cm/result/",
        title: "Results",
    },
    admissions: {
        url: "https://sarkariresult.com.cm/admission/",
        title: "Admissions",
    },
    syllabus: {
        url: "https://sarkariresult.com.cm/syllabus/",
        title: "Syllabus",
    },
    answerKeys: {
        url: "https://sarkariresult.com.cm/answer-key/",
        title: "Answer Keys",
    },
};

export interface UniversalScrapeResult {
    success: boolean;
    timestamp: string;
    cached: boolean;
    summary: {
        homeSectionsCount: number;
        categoryCounts: Record<CategoryKey, number>;
        totalItemsCount: number;
    };
    home: HomeScrapeResult;
    categories: Record<CategoryKey, ScrapedPost[]>;
}

// In-Memory Cache Store with TTL
interface CacheEntry<T> {
    data: T;
    timestamp: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes cache TTL
const cacheStore = new Map<string, CacheEntry<any>>();

export const getCachedData = <T>(key: string): T | null => {
    const entry = cacheStore.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
        cacheStore.delete(key);
        return null;
    }
    return entry.data as T;
};

export const setCachedData = <T>(key: string, data: T): void => {
    cacheStore.set(key, { data, timestamp: Date.now() });
};

export const clearCache = (): void => {
    cacheStore.clear();
};

const DEFAULT_HEADERS = {
    "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
};

const UNWANTED_URL_PATTERNS = [
    "whatsapp.com",
    "t.me",
    "telegram",
    "sarkariresulttools.net",
    "youtube.com",
    "facebook.com",
    "instagram.com",
    "twitter.com",
    "x.com",
    "play.google.com",
    "izooto.com",
];

const isUnwantedLink = (label: string, url: string): boolean => {
    const lowerUrl = url.toLowerCase();
    const lowerLabel = label.toLowerCase();
    if (UNWANTED_URL_PATTERNS.some((pattern) => lowerUrl.includes(pattern))) {
        return true;
    }
    if (lowerLabel.includes("sarkari result") && lowerLabel.length < 28) {
        return true;
    }
    if (
        lowerLabel.includes("में आपका स्वागत है") ||
        lowerLabel.includes("join") ||
        lowerLabel.includes("follow")
    ) {
        return true;
    }
    return false;
};

/**
 * Scrapes the Home Page (https://sarkariresult.com.cm/)
 * Accurately extracts all 9 category sections and top trending posts without cross-category overwriting.
 */
export const scrapeHomePage = async (forceRefresh: boolean = false): Promise<HomeScrapeResult> => {
    const cacheKey = "home_page";
    if (!forceRefresh) {
        const cached = getCachedData<HomeScrapeResult>(cacheKey);
        if (cached) return cached;
    }

    const { data } = await axios.get("https://sarkariresult.com.cm/", {
        headers: DEFAULT_HEADERS,
        timeout: 15000,
    });

    const $ = cheerio.load(data);

    const result: HomeScrapeResult = {
        trending: [],
        latestJobs: [],
        results: [],
        admitCards: [],
        answerKeys: [],
        admissions: [],
        syllabus: [],
        tenthPassJobs: [],
        outsourcingJobs: [],
        importantDocuments: [],
    };

    // 1. Extract Trending / Quick-Access Links from Top Area
    const seenTrendingUrls = new Set<string>();
    $(".entry-content p a").each((_, a) => {
        const text = $(a).text().trim().replace(/\s+/g, " ");
        const href = $(a).attr("href");
        if (
            text &&
            href &&
            href.startsWith("http") &&
            !seenTrendingUrls.has(href) &&
            !isUnwantedLink(text, href)
        ) {
            seenTrendingUrls.add(href);
            result.trending.push({ title: text, url: href });
        }
    });

    // 2. Extract All 9 Columns from Homepage using strict heading categorization
    $("ul.wp-block-latest-posts__list").each((_, ul) => {
        let heading = $(ul).prevAll("p, h2, h3, h4, h5").first().text().trim();
        if (!heading) {
            heading = $(ul)
                .closest(".wp-block-column, td, div")
                .find("p, h2, h3, h4")
                .first()
                .text()
                .trim();
        }

        const h = heading.toLowerCase().replace(/\s+/g, " ");
        const posts: ScrapedPost[] = [];

        $(ul)
            .find("li")
            .each((_, li) => {
                const a = $(li).find("a").first();
                const title = a.text().trim();
                const url = a.attr("href");
                if (title && url && url.startsWith("http") && !isUnwantedLink(title, url)) {
                    posts.push({ title, url });
                }
            });

        // Strict priority matching to prevent "10th/ITI" and "Outsourcing" from overwriting "Latest Jobs"
        if (h.includes("10th") || h.includes("iti")) {
            result.tenthPassJobs = posts;
        } else if (h.includes("outsourcing")) {
            result.outsourcingJobs = posts;
        } else if (h.includes("latest job")) {
            result.latestJobs = posts;
        } else if (h.includes("result")) {
            result.results = posts;
        } else if (h.includes("admit")) {
            result.admitCards = posts;
        } else if (h.includes("answer")) {
            result.answerKeys = posts;
        } else if (h.includes("admission")) {
            result.admissions = posts;
        } else if (h.includes("syllabus")) {
            result.syllabus = posts;
        } else if (h.includes("document") || h.includes("important") || h.includes("certificate")) {
            result.importantDocuments = posts;
        }
    });

    setCachedData(cacheKey, result);
    return result;
};

/**
 * Scrapes a single dedicated Category Page (e.g., /latest-jobs/, /admit-card/, etc.)
 * Captures the full list (up to 100+ items) with clean title, URL, and lastDate if available.
 */
export const scrapeCategoryPage = async (
    categoryKey: CategoryKey,
    forceRefresh: boolean = false
): Promise<ScrapedPost[]> => {
    const endpoint = CATEGORY_ENDPOINTS[categoryKey];
    if (!endpoint) {
        throw new Error(`Invalid category key: ${categoryKey}`);
    }

    const cacheKey = `category_${categoryKey}`;
    if (!forceRefresh) {
        const cached = getCachedData<ScrapedPost[]>(cacheKey);
        if (cached) return cached;
    }

    const { data } = await axios.get(endpoint.url, {
        headers: DEFAULT_HEADERS,
        timeout: 15000,
    });

    const $ = cheerio.load(data);
    const items: ScrapedPost[] = [];
    const seenUrls = new Set<string>();

    // Support both ul.latest-posts-last-date (used in latest-jobs) and ul.wp-block-latest-posts__list
    $("ul.latest-posts-last-date li, ul.wp-block-latest-posts__list li, .entry-content ul li").each(
        (_, li) => {
            const a = $(li).find("a").first();
            if (!a.length) return;

            const href = a.attr("href");
            const linkText = a.text().trim().replace(/\s+/g, " ");
            const fullText = $(li).text().trim().replace(/\s+/g, " ");

            if (!href || !href.startsWith("http") || seenUrls.has(href)) return;
            if (isUnwantedLink(linkText, href)) return;
            if (fullText.includes("में आपका स्वागत है")) return;

            seenUrls.add(href);

            // Extract last date if present in the row text (e.g., "– Last Date: 16 November 2026")
            let lastDate: string | undefined = undefined;
            const lastDateMatch = fullText.match(/Last Date\s*:\s*([^–\n\r]+)/i);
            if (lastDateMatch && lastDateMatch[1]) {
                lastDate = lastDateMatch[1].trim();
            }

            const postItem: ScrapedPost = {
                title: linkText,
                url: href,
            };

            if (lastDate) {
                postItem.lastDate = lastDate;
            }

            items.push(postItem);
        }
    );

    setCachedData(cacheKey, items);
    return items;
};

/**
 * Scrapes all 6 dedicated category pages concurrently
 */
export const scrapeAllCategories = async (
    forceRefresh: boolean = false
): Promise<Record<CategoryKey, ScrapedPost[]>> => {
    const keys = Object.keys(CATEGORY_ENDPOINTS) as CategoryKey[];

    const promises = keys.map(async (key) => {
        try {
            const items = await scrapeCategoryPage(key, forceRefresh);
            return { key, items, success: true };
        } catch (error: any) {
            console.error(`Failed to scrape category ${key}:`, error.message);
            return { key, items: [], success: false };
        }
    });

    const settled = await Promise.allSettled(promises);
    const result: Record<CategoryKey, ScrapedPost[]> = {
        latestJobs: [],
        admitCards: [],
        results: [],
        admissions: [],
        syllabus: [],
        answerKeys: [],
    };

    settled.forEach((outcome) => {
        if (outcome.status === "fulfilled") {
            const { key, items } = outcome.value;
            result[key] = items;
        }
    });

    return result;
};

/**
 * The Universal Scraper: Fetches Home Page + all 6 dedicated category listings concurrently.
 * Combines everything into one single comprehensive JSON response.
 */
export const scrapeUniversal = async (
    forceRefresh: boolean = false
): Promise<UniversalScrapeResult> => {
    const universalCacheKey = "universal_feed";
    if (!forceRefresh) {
        const cached = getCachedData<UniversalScrapeResult>(universalCacheKey);
        if (cached) {
            return { ...cached, cached: true };
        }
    }

    // Scrape homepage and all categories concurrently in parallel
    const [homeResult, categoriesResult] = await Promise.all([
        scrapeHomePage(forceRefresh),
        scrapeAllCategories(forceRefresh),
    ]);

    const categoryCounts: Record<CategoryKey, number> = {
        latestJobs: categoriesResult.latestJobs.length,
        admitCards: categoriesResult.admitCards.length,
        results: categoriesResult.results.length,
        admissions: categoriesResult.admissions.length,
        syllabus: categoriesResult.syllabus.length,
        answerKeys: categoriesResult.answerKeys.length,
    };

    const totalCategoryItems = Object.values(categoryCounts).reduce((a, b) => a + b, 0);

    const universalResponse: UniversalScrapeResult = {
        success: true,
        timestamp: new Date().toISOString(),
        cached: false,
        summary: {
            homeSectionsCount: 9,
            categoryCounts,
            totalItemsCount: totalCategoryItems + homeResult.trending.length,
        },
        home: homeResult,
        categories: categoriesResult,
    };

    setCachedData(universalCacheKey, universalResponse);
    return universalResponse;
};

/**
 * Backwards compatibility helper for `/api/v1/all`
 * Fixed so that `latestJobs` is never overwritten and `syllabus` is included.
 */
export const scrape = async (): Promise<HomeScrapeResult> => {
    return scrapeHomePage();
};
