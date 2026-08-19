import mongoose from "mongoose";
import { Notification } from "../models/notification.model.js";
import { syncCategory, syncAllCategories, scrapeCategoryList } from "../services/detailScraper.service.js";
const parsePagination = (req) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const requestedLimit = parseInt(req.query.limit, 10) || 10;
    // User constraint: max data per page chunk is 10
    const limit = Math.min(10, Math.max(1, requestedLimit));
    const skip = (page - 1) * limit;
    return { page, limit, skip };
};
const handleNotifications = async (req, res, categoryOverride) => {
    try {
        const { page, limit, skip } = parsePagination(req);
        const category = categoryOverride || req.query.category;
        const search = req.query.search;
        const query = {};
        if (category) {
            query.category = category;
        }
        if (search) {
            query.title = { $regex: search, $options: "i" };
        }
        if (mongoose.connection.readyState === 1) {
            const total = await Notification.countDocuments(query);
            const totalPages = Math.ceil(total / limit) || 1;
            const data = await Notification.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .select("-contentHtml");
            res.status(200).json({
                success: true,
                pagination: {
                    total,
                    page,
                    limit,
                    totalPages,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1,
                },
                data,
            });
            return;
        }
        // Fallback live mode if DB is not active
        const selectedCategory = category || "job";
        const items = await scrapeCategoryList(selectedCategory);
        let filteredItems = items;
        if (search) {
            const lowerSearch = search.toLowerCase();
            filteredItems = items.filter((item) => item.title.toLowerCase().includes(lowerSearch));
        }
        const total = filteredItems.length;
        const totalPages = Math.ceil(total / limit) || 1;
        const paginatedItems = filteredItems.slice(skip, skip + limit);
        res.status(200).json({
            success: true,
            mode: "live-fallback",
            pagination: {
                total,
                page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
            },
            data: paginatedItems,
        });
    }
    catch (err) {
        console.error("Error fetching notifications:", err);
        res.status(500).json({
            success: false,
            error: err.message || "Failed to fetch notifications",
        });
    }
};
export const getNotifications = async (req, res) => {
    return handleNotifications(req, res);
};
export const getJobs = async (req, res) => {
    return handleNotifications(req, res, "job");
};
export const getAdmitCards = async (req, res) => {
    return handleNotifications(req, res, "admit-card");
};
export const getResults = async (req, res) => {
    return handleNotifications(req, res, "result");
};
export const getAnswerKeys = async (req, res) => {
    return handleNotifications(req, res, "answer-key");
};
export const getNotificationById = async (req, res) => {
    try {
        const id = req.params.id;
        if (mongoose.connection.readyState === 1) {
            if (!id || typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
                res.status(400).json({ success: false, error: "Invalid Notification ID format" });
                return;
            }
            const item = await Notification.findById(id);
            if (!item) {
                res.status(404).json({ success: false, error: "Notification not found" });
                return;
            }
            res.status(200).json({ success: true, data: item });
            return;
        }
        res.status(400).json({ success: false, error: "Database required for ID lookup" });
    }
    catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
export const triggerSync = async (req, res) => {
    try {
        const category = req.params.category;
        const limitPerCategory = parseInt(req.query.limit, 10) || 10;
        let result;
        if (category) {
            result = await syncCategory(category, limitPerCategory);
        }
        else {
            result = await syncAllCategories(limitPerCategory);
        }
        res.status(200).json({
            success: true,
            message: "Scraping & database synchronization completed",
            result,
        });
    }
    catch (err) {
        console.error("Error triggering sync:", err);
        res.status(500).json({
            success: false,
            error: err.message || "Synchronization failed",
        });
    }
};
//# sourceMappingURL=notification.controller.js.map