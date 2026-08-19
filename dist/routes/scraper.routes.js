import { Router } from "express";
import { scrapeWebsite, scrapeByUrl } from "../controllers/scraper.controller.js";
const router = Router();
router.get("/v1/all", scrapeWebsite);
// Web scraping by URL endpoint (accepts title and url in body / query params)
router.get("/v1/scrape/url", scrapeByUrl);
router.post("/v1/scrape/url", scrapeByUrl);
export default router;
//# sourceMappingURL=scraper.routes.js.map