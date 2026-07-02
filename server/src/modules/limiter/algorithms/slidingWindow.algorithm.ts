import redis from "../../../common/config/redis";
import { ConsumeTokenOutput , ConsumeTokenInput } from "../limiter.types";
import { SlidingWindowState } from "../types/slidingWindow.type";

import { RateLimiterAlgorithm } from "../types/algorithm.type";

export class SlidingWindowAlgorithm implements RateLimiterAlgorithm {
    async consume(input: ConsumeTokenInput): Promise<ConsumeTokenOutput> {
        const { apikey , maxTokens } = input;
        const redisKey = `${input.algorithm}:${apikey}`;
        const now = Math.floor(Date.now() / 1000);
        const WINDOW_SIZE = 60;
        
        const raw = await redis.get(redisKey);
        let state: SlidingWindowState;
        if (!raw) {
            state = {
                timestamps: [],
            };
        } else {
            state = JSON.parse(raw);
        }

        state.timestamps = state.timestamps.filter((timeStamp) => now - timeStamp < WINDOW_SIZE);

        if (state.timestamps.length >= maxTokens) {
            const oldestTimestamp = state.timestamps[0] || now;
            const retryAfter = WINDOW_SIZE - (now - oldestTimestamp);
            return {
                allowed: false,
                remainingTokens: 0,
                retryAfter: Math.max(0, retryAfter),
            };
        }

        state.timestamps.push(now);
        await redis.set(redisKey, JSON.stringify(state), "EX", WINDOW_SIZE);

        return {
            allowed: true,
            remainingTokens: Math.max(0, maxTokens - state.timestamps.length),
        };
    }
}