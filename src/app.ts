import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import { config } from "./config/env.js";
import { logger, morganStream } from "./config/logger.js";
import { swaggerUi, swaggerSpec } from "./config/swagger.js";
import scraperRouter from "./routes/scraper.routes.js";

const app = express();

// Security HTTP headers
app.use(
    helmet({
        contentSecurityPolicy: false, // Allows Swagger UI inline scripts/styles
    })
);

// Gzip Compression
app.use(compression());

// CORS configuration
app.use(cors());

// Body Parsers
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// HTTP Request Logging via Morgan & Winston
app.use(morgan(config.nodeEnv === "development" ? "dev" : "combined", { stream: morganStream }));

// Rate Limiting (100 requests per 15 min per IP)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: "Too many requests from this IP, please try again after 15 minutes.",
    },
});
app.use("/api/", limiter);

// Swagger Documentation Route
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Production-Grade Health Check Endpoint on :5000/
app.get("/", (req: Request, res: Response) => {
    const dbStateMap: Record<number, string> = {
        0: "disconnected",
        1: "connected",
        2: "connecting",
        3: "disconnecting",
    };

    const dbState = dbStateMap[mongoose.connection.readyState] || "unknown";
    const isHealthy = mongoose.connection.readyState === 1 || config.nodeEnv === "development";

    const memoryUsage = process.memoryUsage();
    const memory = {
        rssMB: (memoryUsage.rss / 1024 / 1024).toFixed(2),
        heapTotalMB: (memoryUsage.heapTotal / 1024 / 1024).toFixed(2),
        heapUsedMB: (memoryUsage.heapUsed / 1024 / 1024).toFixed(2),
    };

    res.status(isHealthy ? 200 : 503).json({
        status: isHealthy ? "ok" : "degraded",
        service: "Sharagg Government Notification & Quote Service",
        environment: config.nodeEnv,
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        database: {
            state: dbState,
            host: mongoose.connection.host || "none",
        },
        memory,
        swaggerDocs: "/api-docs",
        endpoints: {
            scrapeAll: "/api/v1/all",
            scrapeByUrl: "/api/v1/scrape/url",
        },
    });
});

// API Routes
app.use("/api", scraperRouter);

// 404 Handler
app.use((req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        error: "Route not found",
    });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    logger.error("Unhandled Exception:", err);
    res.status(500).json({
        success: false,
        error: config.nodeEnv === "production" ? "Internal server error" : err.message,
    });
});

export default app;
