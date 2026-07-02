import { RateLimitAlgorithm } from "./types/algorithm.type";

export interface TokenBucket{
    tokens: number;
    lastRefill: number;
}
export interface ConsumeTokenInput{
    apikey:string;
    maxTokens:number;
    refillRate:number;
    algorithm: RateLimitAlgorithm;
}
export interface ConsumeTokenOutput{
    allowed:boolean;
    remainingTokens:number;
    retryAfter?:number
 
}