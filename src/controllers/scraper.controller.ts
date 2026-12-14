import type { Request, Response } from "express";
import {
    scrapeUniversal,
    scrapeHomePage,
    scrapeCategoryPage,
    type CategoryKey,
} from "../services/scraper.service.js";
import { scrapeAndSaveUrl } from "../services/detailScraper.service.js";
import type { NotificationCategory } from "../models/notification.model.js";
import { config } from "../config/env.js";

/**
 * Universal API Endpoint: Serves Home Page + all 6 dedicated category listings at once.
 * Route: GET /api/v1/universal
 */
export const getUniversalFeed = async (req: Request, res: Response): Promise<void> => {
    try {
        const forceRefresh = req.query.refresh === "true" || req.query.force === "true";
        const result = await scrapeUniversal(forceRefresh);

        res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
        res.setHeader("X-Cache", result.cached ? "HIT" : "MISS");
        res.status(200).json(result);
    } catch (err: any) {
        console.error("Error in getUniversalFeed:", err);
        res.status(500).json({
            success: false,
            error: err.message || "Failed to fetch universal data feed",
        });
    }
};

/**
 * Home Page API Endpoint: Serves all 9 sections + trending items from the home page.
 * Route: GET /api/v1/home
 */
export const getHomeFeed = async (req: Request, res: Response): Promise<void> => {
    try {
        const forceRefresh = req.query.refresh === "true" || req.query.force === "true";
        const data = await scrapeHomePage(forceRefresh);

        res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
        res.status(200).json({
            success: true,
            source: "https://sarkariresult.com.cm/",
            timestamp: new Date().toISOString(),
            data,
        });
    } catch (err: any) {
        console.error("Error in getHomeFeed:", err);
        res.status(500).json({
            success: false,
            error: err.message || "Failed to fetch home page feed",
        });
    }
};

/**
 * Controller helper to serve any single dedicated category feed
 */
const handleCategoryRequest = async (
    categoryKey: CategoryKey,
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const forceRefresh = req.query.refresh === "true" || req.query.force === "true";
        const data = await scrapeCategoryPage(categoryKey, forceRefresh);

        res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
        res.status(200).json({
            success: true,
            category: categoryKey,
            count: data.length,
            timestamp: new Date().toISOString(),
            data,
        });
    } catch (err: any) {
        console.error(`Error in handleCategoryRequest (${categoryKey}):`, err);
        res.status(500).json({
            success: false,
            category: categoryKey,
            error: err.message || `Failed to fetch ${categoryKey} category`,
        });
    }
};

export const getLatestJobs = (req: Request, res: Response) =>
    handleCategoryRequest("latestJobs", req, res);

export const getAdmitCards = (req: Request, res: Response) =>
    handleCategoryRequest("admitCards", req, res);

export const getResults = (req: Request, res: Response) =>
    handleCategoryRequest("results", req, res);

export const getAdmissions = (req: Request, res: Response) =>
    handleCategoryRequest("admissions", req, res);

export const getSyllabus = (req: Request, res: Response) =>
    handleCategoryRequest("syllabus", req, res);

export const getAnswerKeys = (req: Request, res: Response) =>
    handleCategoryRequest("answerKeys", req, res);

/**
 * Backwards compatibility route: GET /api/v1/all
 * If mode=home, returns home feed.
 * Default: Returns Universal feed serving all sections at once.
 */
export const scrapeWebsite = async (req: Request, res: Response): Promise<void> => {
    try {
        const mode = (req.query.mode as string)?.toLowerCase();
        const forceRefresh = req.query.refresh === "true" || req.query.force === "true";

        if (mode === "home") {
            const data = await scrapeHomePage(forceRefresh);
            res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
            res.status(200).json({
                success: true,
                data,
            });
            return;
        }

        // Default: Universal feed
        const result = await scrapeUniversal(forceRefresh);
        res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
        res.setHeader("X-Cache", result.cached ? "HIT" : "MISS");
        res.status(200).json(result);
    } catch (err: any) {
        console.error("Error during scraping:", err);
        res.status(500).json({
            success: false,
            error: err.message || "Failed to scrape notification data",
        });
    }
};

/**
 * Web scraping by URL endpoint (accepts title, url, category in body / query params)
 * Route: GET /api/v1/scrape/url, POST /api/v1/scrape/url
 */
export const scrapeByUrl = async (req: Request, res: Response): Promise<void> => {
    try {
        const title = req.body?.title || (req.query?.title as string) || "";
        const url = req.body?.url || (req.query?.url as string) || "";
        const category = (req.body?.category ||
            req.query?.category ||
            "job") as NotificationCategory;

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

/**
 * Modern High-Performance EJS UI Renderer
 * Route: GET /seen
 */
export const renderSeenPage = async (req: Request, res: Response): Promise<void> => {
    try {
        const forceRefresh = req.query.refresh === "true" || req.query.force === "true";
        const universalData = await scrapeUniversal(forceRefresh);

        const host = req.get("host") || `localhost:${config.port}`;
        const protocol = req.protocol || "http";
        const baseUrl = `${protocol}://${host}`;

        res.render("seen", {
            data: universalData,
            baseUrl,
            activeTab: req.query.tab || "universal",
            query: req.query,
        });
    } catch (err: any) {
        console.error("Error rendering /seen view:", err);
        res.status(500).send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <title>Server Error - GovResult Hub</title>
                <script src="https://cdn.tailwindcss.com"></script>
            </head>
            <body class="bg-slate-950 text-white min-h-screen flex items-center justify-center p-6">
                <div class="max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl">
                    <div class="w-16 h-16 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">!</div>
                    <h1 class="text-2xl font-bold mb-2">Service Momentarily Busy</h1>
                    <p class="text-slate-400 text-sm mb-6">${err.message || "Failed to load live notification feeds."}</p>
                    <a href="/seen?refresh=true" class="inline-block px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition">
                        Retry with Live Fetch
                    </a>
                </div>
            </body>
            </html>
        `);
    }
};

