import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { config } from "./env.js";

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Sharagg Government Notification & Quote Service API",
            version: "1.0.0",
            description:
                "Production-grade microservice for scraping, persisting, and delivering Indian government recruitment updates, exam results, admit cards, and answer keys.",
            contact: {
                name: "Sharagg Engineering Team",
            },
        },
        servers: [
            {
                url: `http://localhost:${config.port}`,
                description: "Current Application Environment",
            },
        ],
        paths: {
            "/": {
                get: {
                    summary: "Production Health Check Endpoint",
                    description: "Returns health status, database state, process uptime, memory metrics, and service info.",
                    responses: {
                        "200": {
                            description: "Healthy service status",
                        },
                    },
                },
            },
            "/api/v1/all": {
                get: {
                    summary: "Live Overview Scraper",
                    description: "Fetches live category listings across all 6 sections directly from source.",
                    responses: {
                        "200": {
                            description: "Live scraped data payload",
                        },
                    },
                },
            },

            "/api/v1/scrape/url": {
                get: {
                    summary: "Scrape Web Page by URL and Save/Update Database",
                    description: "Accepts title and url in request body (or query), performs web scraping, sets update date, upserts into MongoDB, and returns JSON payload attached with title.",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    required: ["url"],
                                    properties: {
                                        title: { type: "string", example: "Custom Page Title" },
                                        url: { type: "string", example: "https://sarkariresult.com.cm/sample-post/" },
                                    },
                                },
                            },
                        },
                    },
                    responses: {
                        "200": { description: "Scraped detail data saved to DB with update date and returned with attached title" },
                        "400": { description: "Missing required parameter 'url'" },
                        "500": { description: "Internal server or scraping error" },
                    },
                },
                post: {
                    summary: "Scrape Web Page by URL (POST alternative)",
                    description: "POST variant for clients that do not support sending body with GET requests.",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    required: ["url"],
                                    properties: {
                                        title: { type: "string", example: "Custom Page Title" },
                                        url: { type: "string", example: "https://sarkariresult.com.cm/sample-post/" },
                                    },
                                },
                            },
                        },
                    },
                    responses: { "200": { description: "Scraped detail data" } },
                },
            },
        },
    },
    apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
export { swaggerUi };
