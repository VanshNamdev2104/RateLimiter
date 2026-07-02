import { Redis } from "ioredis";
import { env } from "./dotenv";
export const bullconnection = new Redis(env.REDIS_URL!);