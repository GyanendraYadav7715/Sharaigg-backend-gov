import type { NotificationCategory } from "../models/notification.model.js";
export declare const scrapeDetailPage: (url: string, category?: NotificationCategory) => Promise<{
    title: string;
    url: string;
    category: NotificationCategory;
    postDate: string;
    shortInfo: string;
    imageUrl: string;
    importantDates: {
        label: string;
        value: string;
    }[];
    applicationFee: {
        label: string;
        value: string;
    }[];
    ageLimit: {
        label: string;
        value: string;
    }[];
    faqs: {
        question: string;
        answer: string;
    }[];
    tables: string[][][];
    importantLinks: {
        label: string;
        url: string;
        note?: string;
    }[];
    contentHtml: string;
    scrapedAt: Date;
}>;
export declare const scrapeAndSaveUrl: (inputTitle?: string, targetUrl?: string, category?: NotificationCategory) => Promise<any>;
//# sourceMappingURL=detailScraper.service.d.ts.map