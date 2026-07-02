import { Redis } from "ioredis";
import { env } from "./dotenv";
import logger from "./logger";

const redis = new Redis(env.REDIS_URL!);

redis.on("connect", () => {
    logger.info("Redis connected");
});

redis.on("error", (error) => {
    logger.error("Redis connection error", error);
});

export default redis;