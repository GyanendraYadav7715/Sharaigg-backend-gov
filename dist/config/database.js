import mongoose from "mongoose";
import { config } from "./env.js";
export const connectDB = async () => {
    try {
        mongoose.set("strictQuery", true);
        const conn = await mongoose.connect(config.mongodbUri);
        console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    }
    catch (err) {
        console.error(`MongoDB Connection Error: ${err.message}`);
        // In local development without active mongo server, warn without breaking app startup if fallback mode is desired
        if (config.nodeEnv === "development") {
            console.warn("Continuing server startup. Note: Database features require MongoDB to be running.");
        }
        else {
            process.exit(1);
        }
    }
};
//# sourceMappingURL=database.js.map