import { TokenBucket } from "./limiter.types";

export const refillBucket = (
    bucket: TokenBucket,
    maxTokens: number,
    refillRate: number
): TokenBucket => {

    const now = Date.now() / 1000;

    const timeDelta =
        now - bucket.lastRefill;

    const refillAmount =
        timeDelta * refillRate;

    bucket.tokens = Math.min(
        maxTokens,
        bucket.tokens + refillAmount
    );

    bucket.lastRefill = now;

    return bucket;
};