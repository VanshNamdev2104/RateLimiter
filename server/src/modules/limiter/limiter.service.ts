import {
    ConsumeTokenInput,
    ConsumeTokenOutput
} from "./limiter.types";
import { RateLimiterFactory } from "./factory/limiter.factory";

class limiterService {
    async consumeTokens(input: ConsumeTokenInput): Promise<ConsumeTokenOutput> {
        const limiter = RateLimiterFactory.create(
            input.algorithm
        );

        return limiter.consume(input);
    }
}

export default new limiterService();