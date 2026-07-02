import { ConsumeTokenOutput , ConsumeTokenInput } from "../limiter.types";
export enum RateLimitAlgorithm {
  TOKEN_BUCKET = "TOKEN_BUCKET",
  FIXED_WINDOW = "FIXED_WINDOW",
  SLIDING_WINDOW = "SLIDING_WINDOW",
  LEAKY_BUCKET = "LEAKY_BUCKET",
}
export interface RateLimiterAlgorithm {
    consume(input:ConsumeTokenInput):Promise<ConsumeTokenOutput>
}