import { Router } from "express";
import {
    getUniversalFeed,
    getHomeFeed,
    getLatestJobs,
    getAdmitCards,
    getResults,
    getAdmissions,
    getSyllabus,
    getAnswerKeys,
    scrapeWebsite,
    scrapeByUrl,
    renderSeenPage,
} from "../controllers/scraper.controller.js";

const router = Router();

/**
 * Frontend View on /seen (also mounted on router for API consistency)
 */
router.get("/seen", renderSeenPage);
router.get("/v1/seen", renderSeenPage);

/**
 * Universal Endpoint: Serves everything at once (Home Page sections + Deep Category listings)
 */
router.get("/v1/universal", getUniversalFeed);

/**
 * Home Page Endpoint: Scrapes https://sarkariresult.com.cm/ with all 9 columns + trending cards
 */
router.get("/v1/home", getHomeFeed);

/**
 * Individual Dedicated Category Endpoints
 */
router.get("/v1/latest-jobs", getLatestJobs);
router.get("/v1/jobs", getLatestJobs);

router.get("/v1/admit-card", getAdmitCards);
router.get("/v1/admit-cards", getAdmitCards);

router.get("/v1/result", getResults);
router.get("/v1/results", getResults);

router.get("/v1/admission", getAdmissions);
router.get("/v1/admissions", getAdmissions);

router.get("/v1/syllabus", getSyllabus);

router.get("/v1/answer-key", getAnswerKeys);
router.get("/v1/answer-keys", getAnswerKeys);

/**
 * Backwards Compatible / Universal Route
 */
router.get("/v1/all", scrapeWebsite);

/**
 * Scrape Detailed Notification Page by URL (Accepts title, url, category)
 */
router.get("/v1/scrape/url", scrapeByUrl);
router.post("/v1/scrape/url", scrapeByUrl);

export default router;
