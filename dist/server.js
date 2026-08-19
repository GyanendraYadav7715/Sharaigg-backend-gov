import app from "./app.js";
import { config } from "./config/env.js";
import { connectDB } from "./config/database.js";
import { logger } from "./config/logger.js";
import mongoose from "mongoose";
const startServer = async () => {
    // Connect to Database
    await connectDB();
    const server = app.listen(config.port, () => {
        logger.info(`Server listening on port ${config.port} [${config.nodeEnv}]`);
        logger.info(`Swagger Documentation available at http://localhost:${config.port}/api-docs`);
        logger.info(`Production Health Check available at http://localhost:${config.port}/`);
    });
    server.on("error", (err) => {
        if (err.code === "EADDRINUSE") {
            logger.error(`Port ${config.port} is already in use. Please specify a different PORT environment variable.`);
        }
        else {
            logger.error("Server error:", err);
        }
    });
    // Graceful Shutdown Handler
    const shutdown = async (signal) => {
        logger.info(`Received ${signal}. Initiating graceful shutdown...`);
        server.close(async () => {
            logger.info("HTTP server closed.");
            if (mongoose.connection.readyState !== 0) {
                await mongoose.connection.close();
                logger.info("MongoDB connection closed.");
            }
            process.exit(0);
        });
        // Force shutdown after 10 seconds if not drained
        setTimeout(() => {
            logger.error("Could not close connections in time, forcefully shutting down.");
            process.exit(1);
        }, 10000);
    };
    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
};
startServer();
//# sourceMappingURL=server.js.map