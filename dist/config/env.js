export const config = {
    port: process.env.PORT ? parseInt(process.env.PORT, 10) : 5000,
    nodeEnv: process.env.NODE_ENV || "development",
    mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/sharagg_notifications",
};
//# sourceMappingURL=env.js.map