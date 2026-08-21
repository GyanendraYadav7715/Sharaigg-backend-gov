import mongoose from "mongoose";
import { config } from "./env.js";

export const connectDB = async (): Promise<void> => {
    if (mongoose.connection.readyState >= 1) {
        return;
    }

    try {
        mongoose.set("strictQuery", true);
        const conn = await mongoose.connect(config.mongodbUri, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    } catch (err: any) {
        console.warn(`MongoDB Connection Warning: ${err.message}. Continuing in zero-DB live mode.`);
    }
};
