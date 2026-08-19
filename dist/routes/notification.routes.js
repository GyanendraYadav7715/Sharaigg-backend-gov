import { Router } from "express";
import { getNotifications, getJobs, getAdmitCards, getResults, getAnswerKeys, getNotificationById, triggerSync, } from "../controllers/notification.controller.js";
const router = Router();
// Category specific paginated endpoints (max 10 items chunk)
router.get("/v1/notifications", getNotifications);
router.get("/v1/jobs", getJobs);
router.get("/v1/admit-cards", getAdmitCards);
router.get("/v1/results", getResults);
router.get("/v1/answer-keys", getAnswerKeys);
router.get("/v1/notifications/:id", getNotificationById);
// Sync & detail scraping trigger endpoints
router.post("/v1/scrape/sync", triggerSync);
router.post("/v1/scrape/sync/:category", triggerSync);
router.get("/v1/scrape/sync", triggerSync);
router.get("/v1/scrape/sync/:category", triggerSync);
export default router;
//# sourceMappingURL=notification.routes.js.map