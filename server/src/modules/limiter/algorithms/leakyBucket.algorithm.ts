import redis from "../../../common/config/redis";
import { ConsumeTokenOutput , ConsumeTokenInput } from "../limiter.types";
import { RateLimiterAlgorithm } from "../types/algorithm.type";
import { LeakyBucketState } from "../types/LeakyBucket.ttype";


export class LeakyBucketAlgorithm implements RateLimiterAlgorithm {
    async consume(input: ConsumeTokenInput): Promise<ConsumeTokenOutput> {
        const { apikey, maxTokens, refillRate } = input;
        const redisKey = `${input.algorithm}:${apikey}`;
        const now = Date.now() / 1000;
        
        const raw = await redis.get(redisKey);
        let state: LeakyBucketState;
        
        if (!raw) {
            state = {
                water: 0,
                lastleak: now,
            };
        } else {
            state = JSON.parse(raw);
        }
        const timePassed = Math.max(0, now - state.lastleak);
        const leaked = timePassed * refillRate;
        state.water = Math.max(0, state.water - leaked);
        state.lastleak = now;

        if (state.water + 1 > maxTokens) {
            const retryAfter = (state.water + 1 - maxTokens) / refillRate;
            await redis.set(redisKey, JSON.stringify(state), "EX", 60 * 60 * 24);
            
            return {
                allowed: false,
                remainingTokens: Math.max(0, maxTokens - state.water),
                retryAfter: Math.max(0, retryAfter),
            };
        }
        state.water += 1;
        await redis.set(redisKey, JSON.stringify(state), "EX", 60 * 60 * 24);

        return {
            allowed: true,
            remainingTokens: Math.max(0, maxTokens - state.water),
        };
    }
}