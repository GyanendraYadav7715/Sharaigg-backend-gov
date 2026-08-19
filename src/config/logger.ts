import winston from "winston";
import path from "path";
import fs from "fs";
import { config } from "./env.js";

// Ensure logs directory exists
const logDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
};

const colors = {
    error: "red",
    warn: "yellow",
    info: "green",
    http: "magenta",
    debug: "white",
};

winston.addColors(colors);

const format = winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
);

const consoleFormat = winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.colorize({ all: true }),
    winston.format.printf(
        (info) => `[${info.timestamp}] ${info.level}: ${info.message}${info.stack ? "\n" + info.stack : ""}`
    )
);

const transports = [
    new winston.transports.Console({
        format: config.nodeEnv === "development" ? consoleFormat : format,
    }),
    new winston.transports.File({
        filename: path.join(logDir, "error.log"),
        level: "error",
        format,
    }),
    new winston.transports.File({
        filename: path.join(logDir, "combined.log"),
        format,
    }),
];

export const logger = winston.createLogger({
    level: config.nodeEnv === "development" ? "debug" : "info",
    levels,
    transports,
});

export const morganStream = {
    write: (message: string) => {
        logger.http(message.trim());
    },
};
