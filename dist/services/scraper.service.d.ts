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
export declare const scrape: () => Promise<ScrapeResult>;
//# sourceMappingURL=scraper.service.d.ts.map