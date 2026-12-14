import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { config } from "./env.js";

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "The Sharaigg Company - Government Notification & Universal Scraper API",
            version: "2.0.0",
            description:
                "Production-grade web scraper and API serving Indian government recruitment updates, exam results, admit cards, answer keys, admissions, and syllabus from sarkariresult.com.cm.",
            contact: {
                name: "The Sharaigg Company Engineering Team",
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
                    description:
                        "Returns health status, database state, process uptime, memory metrics, and service info.",
                    responses: {
                        "200": {
                            description: "Healthy service status",
                        },
                    },
                },
            },
            "/api/v1/universal": {
                get: {
                    summary: "Universal All-in-One API Endpoint",
                    description:
                        "Scrapes and returns the Home Page overview (all 9 columns + trending) AND all 6 dedicated deep category feeds (100+ latest jobs, 100+ admit cards, 100+ results, admissions, syllabus, answer keys) in a single consolidated JSON payload.",
                    parameters: [
                        {
                            name: "refresh",
                            in: "query",
                            schema: { type: "boolean" },
                            description: "Set to true to bypass cache and fetch live fresh data",
                        },
                    ],
                    responses: {
                        "200": {
                            description: "Universal aggregated JSON response",
                        },
                    },
                },
            },
            "/api/v1/home": {
                get: {
                    summary: "Home Page Feed",
                    description:
                        "Fetches all 9 categorized sections (Results, Admit Cards, Latest Jobs, Answer Keys, Admissions, Syllabus, 10th/ITI, Outsourcing, Documents) plus top trending alerts from the homepage.",
                    parameters: [
                        {
                            name: "refresh",
                            in: "query",
                            schema: { type: "boolean" },
                            description: "Set to true to bypass cache and fetch live fresh data",
                        },
                    ],
                    responses: {
                        "200": {
                            description: "Live scraped home page data payload",
                        },
                    },
                },
            },
            "/api/v1/latest-jobs": {
                get: {
                    summary: "Dedicated Latest Jobs Category Feed",
                    description:
                        "Scrapes https://sarkariresult.com.cm/latest-jobs/ and delivers 100+ latest jobs with title, url, and parsed lastDate.",
                    parameters: [
                        {
                            name: "refresh",
                            in: "query",
                            schema: { type: "boolean" },
                            description: "Set to true to bypass cache",
                        },
                    ],
                    responses: {
                        "200": { description: "Array of latest jobs" },
                    },
                },
            },
            "/api/v1/admit-card": {
                get: {
                    summary: "Dedicated Admit Cards Category Feed",
                    description:
                        "Scrapes https://sarkariresult.com.cm/admit-card/ and delivers 100+ admit cards.",
                    responses: {
                        "200": { description: "Array of admit cards" },
                    },
                },
            },
            "/api/v1/result": {
                get: {
                    summary: "Dedicated Results Category Feed",
                    description:
                        "Scrapes https://sarkariresult.com.cm/result/ and delivers 100+ examination results.",
                    responses: {
                        "200": { description: "Array of results" },
                    },
                },
            },
            "/api/v1/admission": {
                get: {
                    summary: "Dedicated Admission Category Feed",
                    description:
                        "Scrapes https://sarkariresult.com.cm/admission/ and delivers latest admission notices.",
                    responses: {
                        "200": { description: "Array of admissions" },
                    },
                },
            },
            "/api/v1/syllabus": {
                get: {
                    summary: "Dedicated Syllabus Category Feed",
                    description:
                        "Scrapes https://sarkariresult.com.cm/syllabus/ and delivers syllabus updates.",
                    responses: {
                        "200": { description: "Array of syllabus entries" },
                    },
                },
            },
            "/api/v1/answer-key": {
                get: {
                    summary: "Dedicated Answer Key Category Feed",
                    description:
                        "Scrapes https://sarkariresult.com.cm/answer-key/ and delivers official answer keys.",
                    responses: {
                        "200": { description: "Array of answer keys" },
                    },
                },
            },
            "/api/v1/all": {
                get: {
                    summary: "Aggregated Scraper Endpoint (Backwards Compatible)",
                    description:
                        "Defaults to the Universal feed. Pass query param ?mode=home to receive only homepage sections.",
                    parameters: [
                        {
                            name: "mode",
                            in: "query",
                            schema: { type: "string", enum: ["universal", "home"] },
                            description: "Select mode: 'universal' or 'home'",
                        },
                    ],
                    responses: {
                        "200": {
                            description: "Scraped data payload",
                        },
                    },
                },
            },
            "/api/v1/scrape/url": {
                get: {
                    summary: "Scrape Web Page by URL and Save/Update Database",
                    description:
                        "Accepts title, url, and category in request body (or query), performs deep web scraping, sets update date, upserts into MongoDB, and returns JSON payload.",
                    parameters: [
                        {
                            name: "url",
                            in: "query",
                            schema: { type: "string" },
                            description: "URL to scrape",
                        },
                        {
                            name: "title",
                            in: "query",
                            schema: { type: "string" },
                            description: "Custom title (optional)",
                        },
                        {
                            name: "category",
                            in: "query",
                            schema: {
                                type: "string",
                                enum: [
                                    "job",
                                    "admit-card",
                                    "result",
                                    "answer-key",
                                    "admission",
                                    "syllabus",
                                    "document",
                                    "other",
                                ],
                            },
                            description: "Category of post (optional, default 'job')",
                        },
                    ],
                    responses: {
                        "200": {
                            description: "Scraped detail data saved to DB and returned",
                        },
                        "400": { description: "Missing required parameter 'url'" },
                        "500": { description: "Internal server or scraping error" },
                    },
                },
                post: {
                    summary: "Scrape Web Page by URL (POST variant)",
                    description: "POST variant for clients sending JSON body.",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    required: ["url"],
                                    properties: {
                                        title: { type: "string", example: "Custom Page Title" },
                                        url: {
                                            type: "string",
                                            example:
                                                "https://sarkariresult.com.cm/upessc-up-tgt-2026/",
                                        },
                                        category: {
                                            type: "string",
                                            enum: [
                                                "job",
                                                "admit-card",
                                                "result",
                                                "answer-key",
                                                "admission",
                                                "syllabus",
                                                "document",
                                                "other",
                                            ],
                                            example: "job",
                                        },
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
