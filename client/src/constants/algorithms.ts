import { RateLimitAlgorithm } from "../types";

export interface AlgorithmOption {
  value: RateLimitAlgorithm;
  label: string;
  description: string;
  recommended: string;
  colorClass: string;
}

export const RATE_LIMIT_ALGORITHMS: AlgorithmOption[] = [
  {
    value: "TOKEN_BUCKET",
    label: "Token Bucket",
    description: "Smooth token refill algorithm",
    recommended: "Best for APIs with burst traffic",
    colorClass: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
  {
    value: "FIXED_WINDOW",
    label: "Fixed Window",
    description: "Simple fixed interval limiter",
    recommended: "Simple and lightweight",
    colorClass: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  {
    value: "SLIDING_WINDOW",
    label: "Sliding Window",
    description: "Accurate rolling window limiter",
    recommended: "Most accurate rate limiting",
    colorClass: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  },
  {
    value: "LEAKY_BUCKET",
    label: "Leaky Bucket",
    description: "Constant request flow",
    recommended: "Maintains constant request flow",
    colorClass: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  },
];
