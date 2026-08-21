import type { Request, Response } from "express";
import { scrape } from "../services/scraper.service.js";
import { scrapeAndSaveUrl } from "../services/detailScraper.service.js";
import type { NotificationCategory } from "../models/notification.model.js";

export const scrapeWebsite = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const data = await scrape();
        res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err: any) {
        console.error("Error during scraping:", err);
        res.status(500).json({
            success: false,
            error: err.message || "Failed to scrape notification data",
        });
    }
};

export const scrapeByUrl = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const title = req.body?.title || (req.query?.title as string) || "";
        const url = req.body?.url || (req.query?.url as string) || "";
        const category = (req.body?.category || req.query?.category || "job") as NotificationCategory;

        if (!url) {
            res.status(400).json({
                success: false,
                error: "Parameter 'url' is required in body or query",
            });
            return;
        }

        const data = await scrapeAndSaveUrl(title, url, category);

        res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
        res.status(200).json({
            success: true,
            message: "Data successfully scraped and updated with date",
            data,
        });
    } catch (err: any) {
        console.error("Error during URL scraping:", err);
        res.status(500).json({
            success: false,
            error: err.message || "Failed to scrape URL",
        });
    }
};