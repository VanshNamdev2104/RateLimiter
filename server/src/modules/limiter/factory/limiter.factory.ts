import { TokenBucketAlgorithm } from "../algorithms/tokenBucket.algorithms";
import { RateLimitAlgorithm, RateLimiterAlgorithm } from "../types/algorithm.type";
import { FixedWindowAlgorithm } from "../algorithms/fixedWindow.algorithm";
import { SlidingWindowAlgorithm } from "../algorithms/slidingWindow.algorithm";
import { LeakyBucketAlgorithm } from "../algorithms/leakyBucket.algorithm";

export class RateLimiterFactory {
  static create(algorithm: RateLimitAlgorithm): RateLimiterAlgorithm {
    switch (algorithm) {
      case RateLimitAlgorithm.TOKEN_BUCKET:
        return new TokenBucketAlgorithm()
      case RateLimitAlgorithm.FIXED_WINDOW:
        return new FixedWindowAlgorithm()
      case RateLimitAlgorithm.SLIDING_WINDOW:
        return new SlidingWindowAlgorithm()
      case RateLimitAlgorithm.LEAKY_BUCKET:
        return new LeakyBucketAlgorithm()
      default:
        return new TokenBucketAlgorithm()
    }
  }
}
