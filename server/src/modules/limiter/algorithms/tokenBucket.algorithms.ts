import redis from "../../../common/config/redis";
import {
  ConsumeTokenInput,
  ConsumeTokenOutput,
  TokenBucket,
} from "../limiter.types";
import { refillBucket } from "../tokenbucket";
import { RateLimiterAlgorithm } from "../types/algorithm.type";

export class TokenBucketAlgorithm implements RateLimiterAlgorithm {
  async consume(input: ConsumeTokenInput): Promise<ConsumeTokenOutput> {
    const { apikey, maxTokens, refillRate } = input;
    const redisKey = `${input.algorithm}:${apikey}`;

    const raw = await redis.get(redisKey);
    let bucket: TokenBucket;
    if (!raw) {
      bucket = {
        tokens: maxTokens,
        lastRefill: Math.floor(Date.now() / 1000),
      };
    } else {
      bucket = JSON.parse(raw);
    }
    bucket = refillBucket(bucket, maxTokens, refillRate);

    if (bucket.tokens < 1) {
      const now = Date.now() / 1000;
      const retryAfter = (1 - bucket.tokens) / refillRate;
      await redis.set(redisKey, JSON.stringify(bucket), "EX", 60 * 60 * 24);
      return {
        allowed: false,
        remainingTokens: bucket.tokens,
        retryAfter,
      };
    }
    bucket.tokens -= 1;

    await redis.set(redisKey, JSON.stringify(bucket), "EX", 60 * 60 * 24);
    return {
      allowed: true,
      remainingTokens: bucket.tokens,
    };
  }
}
