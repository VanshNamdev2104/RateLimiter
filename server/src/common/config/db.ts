import mongoose from "mongoose";
import { env } from "./dotenv";
import logger from "./logger";

const connectDB = async (): Promise<void> => {
    try {
        const connection = await mongoose.connect(env.MONGO_URI!);
        logger.info(`[DB] Connected to MongoDB: ${connection.connection.host}`);
    } catch (error) {
        logger.error("[DB] Failed to connect to MongoDB", { error });
        process.exit(1);
    }
}

export default connectDB;