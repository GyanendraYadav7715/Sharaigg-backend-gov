# The Sharaigg Company - Government Notification & Universal Scraper Service

A production-grade microservice for scraping, processing, persisting, and serving Indian government notification updates (Latest Jobs, Admit Cards, Exam Results, Answer Keys, and Important Documents) via high-performance REST APIs.

---

## 📌 Production Features

- **Interactive Swagger Documentation**: Full OpenAPI 3.0 specs and interactive UI served at `http://localhost:5000/api-docs`.
- **Production Health Check Endpoint**: Detailed real-time status on `GET http://localhost:5000/` with database connection state, process uptime, memory metrics, and service info.
- **Structured Logging (`Winston` + `Morgan`)**: Timestamps, log levels (`info`, `warn`, `error`), and automated file logging (`logs/combined.log`, `logs/error.log`).
- **Security & Hardening (`Helmet` & `Rate Limiting`)**: HTTP security response headers and IP-based rate limiting (100 requests per 15 minutes per IP).
- **Compression (`Gzip`)**: Automatic Gzip response compression for fast API response delivery.
- **Graceful Shutdown**: Handlers for `SIGTERM` and `SIGINT` to safely drain HTTP connections and close MongoDB sockets.
- **Live Summary Scraper**: Instant fetch of top categories via `/api/v1/all`.
- **Deep Detail Page Scraper**: Navigates into individual notification links for Latest Jobs, Admit Cards, Results, and Answer Keys to parse structured tables, key dates, eligibility criteria, and links as JSON.
- **MongoDB Persistence**: Stores and upserts scraped notification records with Mongoose schemas to avoid duplicate entries.
- **Paginated REST APIs**: Delivers data in configurable chunks (**max 10 items per page**) with page number metadata.
- **On-Demand Sync Trigger**: Endpoint `/api/v1/scrape/sync` to refresh database entries synchronously or asynchronously.

---

## 🏗️ System Architecture & Design

```mermaid
flowchart TD
    Client[Mobile App / Frontend Client] -->|HTTP Request| API[Express REST API Gateway]
    API -->|Security & Headers| Security[Helmet Security & Rate Limiter]
    API -->|Health Check /| Health[Production Health Check & Memory Stats]
    API -->|Docs /api-docs| Swagger[Swagger UI OpenAPI Docs]
    API -->|Read Paginated Data (Max 10)| DB[(MongoDB Database)]
    API -->|Trigger Sync| ScraperService[Detail Web Scraper Service]
    ScraperService -->|Fetch Pages| Source[SarkariResult Site]
    ScraperService -->|Parse & Extract JSON| Parser[Cheerio HTML Parser]
    Parser -->|Upsert Unique Records| DB
    API -->|Structured Logging| Logger[Winston File & Console Logger]
```

---

## 📁 Directory & Folder Structure

```
sharagg-gov-notification-and-quote-service/
├── docker/
│   ├── Dockerfile             # Multi-stage production Docker image definition
│   └── docker-compose.yml     # Compose file for app container + MongoDB container
├── logs/
│   ├── combined.log           # Winston combined production logs
│   └── error.log              # Winston error logs
├── src/
│   ├── config/
│   │   ├── database.ts        # Mongoose MongoDB connection initializer
│   │   ├── env.ts             # Central environment variables configuration
│   │   ├── logger.ts          # Production Winston & Morgan structured logger
│   │   └── swagger.ts         # Swagger OpenAPI 3.0 specifications
│   ├── controllers/
│   │   ├── notification.controller.ts  # Paginated REST API & Sync controllers
│   │   └── scraper.controller.ts       # Live scraper controller (/api/v1/all)
│   ├── models/
│   │   └── notification.model.ts       # Mongoose Notification Schema & Types
│   ├── routes/
│   │   ├── notification.routes.ts      # Paginated & category API routes
│   │   └── scraper.routes.ts           # Legacy live scraper route (/api/v1/all)
│   ├── services/
│   │   ├── detailScraper.service.ts    # Detail page web scraper & DB sync
│   │   └── scraper.service.ts          # Index page live scraper service
│   ├── app.ts                 # Express application initialization & middleware
│   └── server.ts              # Entry point starting HTTP server & DB connection
├── Dockerfile                 # Root Dockerfile
├── docker-compose.yml         # Root Docker Compose config
├── package.json               # Node.js dependencies & scripts
├── tsconfig.json              # TypeScript compiler settings
└── README.md                  # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18 or above
- **MongoDB**: v6.0+ (running locally on port `27017` or via Docker)

### Installation

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Start MongoDB locally (or via Docker):
   ```bash
   docker run -d -p 27017:27017 --name sharagg-mongo mongo:7.0
   ```

3. Run in Development Mode:
   ```bash
   npm run dev
   ```

4. Build and Run in Production Mode:
   ```bash
   npm run build
   npm start
   ```
   The service will be listening at `http://localhost:5000`.

---

## 🐳 Docker Deployment

### Using Docker Compose (Recommended)

Run the full stack (Express API + MongoDB container) with a single command:

```bash
docker-compose up -d --build
```

- API Service: `http://localhost:5000`
- Swagger Docs: `http://localhost:5000/api-docs`
- Health Check: `http://localhost:5000/`
- MongoDB Container: `mongodb://localhost:27017/sharagg_notifications`

To stop the containers:
```bash
docker-compose down
```

---

## 📡 API Reference & Swagger

### 1. Interactive Swagger UI
- **URL**: `http://localhost:5000/api-docs`
- **Description**: Interactive testing UI for all API endpoints, schemas, and query parameters.

### 2. Production Health Check Endpoint
- **Endpoint**: `GET /`
- **Response Example**:
  ```json
  {
    "status": "ok",
    "service": "Sharagg Government Notification & Quote Service",
    "environment": "production",
    "uptimeSeconds": 342,
    "timestamp": "2026-08-07T22:05:00.000Z",
    "database": {
      "state": "connected",
      "host": "127.0.0.1"
    },
    "memory": {
      "rssMB": "54.20",
      "heapTotalMB": "32.10",
      "heapUsedMB": "21.45"
    },
    "swaggerDocs": "/api-docs"
  }
  ```

---

### 3. High-Performance Scraper APIs & Universal Feed

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/v1/universal` | `GET` | **Universal API**: Serves all things at once (Home sections + 100+ items across each dedicated category) |
| `/api/v1/home` | `GET` | Home Page feed: All 9 columns (Results, Admit Cards, Jobs, etc.) + top trending alerts |
| `/api/v1/latest-jobs` | `GET` | Dedicated feed for `https://sarkariresult.com.cm/latest-jobs/` (100+ jobs with `lastDate`) |
| `/api/v1/admit-card` | `GET` | Dedicated feed for `https://sarkariresult.com.cm/admit-card/` (100+ cards) |
| `/api/v1/result` | `GET` | Dedicated feed for `https://sarkariresult.com.cm/result/` (100+ results) |
| `/api/v1/admission` | `GET` | Dedicated feed for `https://sarkariresult.com.cm/admission/` |
| `/api/v1/syllabus` | `GET` | Dedicated feed for `https://sarkariresult.com.cm/syllabus/` |
| `/api/v1/answer-key` | `GET` | Dedicated feed for `https://sarkariresult.com.cm/answer-key/` |
| `/api/v1/all` | `GET` | Backwards compatible scraper (defaults to Universal API; pass `?mode=home` for home only) |
| `/api/v1/scrape/url` | `GET / POST` | Deep detail scraper for any post URL (extracts tables, dates, fees, age limit, links, and upserts to MongoDB) |

*Query Parameters*:
- `?refresh=true` or `?force=true`: Invalidate cache and fetch fresh live data.
- Headers returned include `X-Cache: HIT | MISS` and HTTP `Cache-Control`.

---

## 📈 Scalability, Performance Optimization & Fast Delivery Architecture

To scale this service for millions of mobile/web clients and deliver responses in under **10 milliseconds**, we implement the following production architecture:

### 1. Asynchronous Worker Queue (BullMQ + Redis)
- **Decoupling**: API request handlers do not wait for live scraping. Instead, background cron worker processes execute scraping jobs asynchronously via Redis BullMQ.
- **Reliability**: Automatic retries, rate-limiting, and dead-letter queues prevent web scraping failures from affecting API availability.

### 2. Multi-Level Caching (Redis + In-Memory)
- **Response Caching**: Cache JSON responses for paginated API requests (`/api/v1/jobs?page=1`) with a TTL of 15 minutes in Redis.
- **Cache Invalidation**: Automatically purge cached keys when fresh data is synced into MongoDB.

### 3. Database Indexing Strategies
- **Compound Indexes**: Indexed on `{ category: 1, createdAt: -1 }` to serve paginated sorted lists in $O(\log N)$ time.
- **Text Index**: Text search index on `title` to support fast full-text searching without table scans.

### 4. Scraping Concurrency & Proxy Rotation
- **Concurrency Control**: Scraping is throttled to 5 parallel requests per domain to operate respectfully without triggering anti-scraping blocks.
- **User-Agent & Header Rotation**: Dynamic User-Agent pool and proxy middleware for resilient data extraction.

### 5. Content Delivery Network (CDN) / Edge API Caching
- **Cloudflare Edge Rules**: Serve popular API endpoints (`/api/v1/all`, `/api/v1/jobs`) directly from edge points of presence across the globe for ultra-low latency.
