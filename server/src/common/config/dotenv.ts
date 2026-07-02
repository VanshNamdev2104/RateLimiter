import dotenv from "dotenv";
dotenv.config();

const Env = ["PORT", "MONGO_URI", "NODE_ENV", "REDIS_URL", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"];
Env.forEach((e) => {
    if (!process.env[e]) {
        throw new Error(`Missing environment variable: ${e}`);
    }
})
export const env = {
    PORT: process.env.PORT || 5000,
    MONGO_URI: process.env.MONGO_URI,
    NODE_ENV: process.env.NODE_ENV || "development",
    REDIS_URL: process.env.REDIS_URL,
    JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
    JWT_ACCESS_EXPIRY: process.env.JWT_ACCESS_EXPIRY || "15m",
    JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRY || "7d",
}

