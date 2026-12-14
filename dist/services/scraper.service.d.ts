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
export type CategoryKey = "latestJobs" | "admitCards" | "results" | "admissions" | "syllabus" | "answerKeys";
export declare const CATEGORY_ENDPOINTS: Record<CategoryKey, {
    url: string;
    title: string;
}>;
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
export declare const getCachedData: <T>(key: string) => T | null;
export declare const setCachedData: <T>(key: string, data: T) => void;
export declare const clearCache: () => void;
/**
 * Scrapes the Home Page (https://sarkariresult.com.cm/)
 * Accurately extracts all 9 category sections and top trending posts without cross-category overwriting.
 */
export declare const scrapeHomePage: (forceRefresh?: boolean) => Promise<HomeScrapeResult>;
/**
 * Scrapes a single dedicated Category Page (e.g., /latest-jobs/, /admit-card/, etc.)
 * Captures the full list (up to 100+ items) with clean title, URL, and lastDate if available.
 */
export declare const scrapeCategoryPage: (categoryKey: CategoryKey, forceRefresh?: boolean) => Promise<ScrapedPost[]>;
/**
 * Scrapes all 6 dedicated category pages concurrently
 */
export declare const scrapeAllCategories: (forceRefresh?: boolean) => Promise<Record<CategoryKey, ScrapedPost[]>>;
/**
 * The Universal Scraper: Fetches Home Page + all 6 dedicated category listings concurrently.
 * Combines everything into one single comprehensive JSON response.
 */
export declare const scrapeUniversal: (forceRefresh?: boolean) => Promise<UniversalScrapeResult>;
/**
 * Backwards compatibility helper for `/api/v1/all`
 * Fixed so that `latestJobs` is never overwritten and `syllabus` is included.
 */
export declare const scrape: () => Promise<HomeScrapeResult>;
//# sourceMappingURL=scraper.service.d.ts.map