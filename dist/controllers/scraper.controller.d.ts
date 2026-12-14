import type { Request, Response } from "express";
/**
 * Universal API Endpoint: Serves Home Page + all 6 dedicated category listings at once.
 * Route: GET /api/v1/universal
 */
export declare const getUniversalFeed: (req: Request, res: Response) => Promise<void>;
/**
 * Home Page API Endpoint: Serves all 9 sections + trending items from the home page.
 * Route: GET /api/v1/home
 */
export declare const getHomeFeed: (req: Request, res: Response) => Promise<void>;
export declare const getLatestJobs: (req: Request, res: Response) => Promise<void>;
export declare const getAdmitCards: (req: Request, res: Response) => Promise<void>;
export declare const getResults: (req: Request, res: Response) => Promise<void>;
export declare const getAdmissions: (req: Request, res: Response) => Promise<void>;
export declare const getSyllabus: (req: Request, res: Response) => Promise<void>;
export declare const getAnswerKeys: (req: Request, res: Response) => Promise<void>;
/**
 * Backwards compatibility route: GET /api/v1/all
 * If mode=home, returns home feed.
 * Default: Returns Universal feed serving all sections at once.
 */
export declare const scrapeWebsite: (req: Request, res: Response) => Promise<void>;
/**
 * Web scraping by URL endpoint (accepts title, url, category in body / query params)
 * Route: GET /api/v1/scrape/url, POST /api/v1/scrape/url
 */
export declare const scrapeByUrl: (req: Request, res: Response) => Promise<void>;
/**
 * Modern High-Performance EJS UI Renderer
 * Route: GET /seen
 */
export declare const renderSeenPage: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=scraper.controller.d.ts.map