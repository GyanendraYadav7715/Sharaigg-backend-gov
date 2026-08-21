import { scrape } from "../services/scraper.service.js";
import { scrapeAndSaveUrl } from "../services/detailScraper.service.js";
export const scrapeWebsite = async (req, res) => {
    try {
        const data = await scrape();
        res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
        res.status(200).json({
            success: true,
            data,
        });
    }
    catch (err) {
        console.error("Error during scraping:", err);
        res.status(500).json({
            success: false,
            error: err.message || "Failed to scrape notification data",
        });
    }
};
export const scrapeByUrl = async (req, res) => {
    try {
        const title = req.body?.title || req.query?.title || "";
        const url = req.body?.url || req.query?.url || "";
        const category = (req.body?.category || req.query?.category || "job");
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
    }
    catch (err) {
        console.error("Error during URL scraping:", err);
        res.status(500).json({
            success: false,
            error: err.message || "Failed to scrape URL",
        });
    }
};
//# sourceMappingURL=scraper.controller.js.map