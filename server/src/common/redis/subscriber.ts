import { Redis } from "ioredis";

import { env } from "../config/dotenv";
export const subscriber = new Redis(env.REDIS_URL!, {
  enableReadyCheck: false,
  maxRetriesPerRequest: null,
});