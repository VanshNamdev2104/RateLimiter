import redis from "../../../common/config/redis"
import { ConsumeTokenOutput , ConsumeTokenInput } from "../limiter.types"
import { RateLimiterAlgorithm } from "../types/algorithm.type";


interface FixedWindowState {
    count: number,
    windowStart: number,
}

export class FixedWindowAlgorithm implements RateLimiterAlgorithm {
    async consume(input: ConsumeTokenInput): Promise<ConsumeTokenOutput> {
        const {apikey , maxTokens } = input
        const redisKey = `${input.algorithm}:${apikey}`
        const now = Math.floor(Date.now() / 1000)
        const raw = await redis.get(redisKey)
        let state:FixedWindowState
        if(!raw){
            state = {
                count:0,
                windowStart: now
            }
        }
        else{
            state = JSON.parse(raw)
        }
        const WINDOW_SIZE= 60;
        if(now-state.windowStart>=WINDOW_SIZE){
            state.count=0
            state.windowStart=now
        }
        if(state.count>=maxTokens){
            const retryAfter = WINDOW_SIZE - (now - state.windowStart);
            return {
                allowed:false,
                remainingTokens:0,
                retryAfter: Math.max(0, retryAfter)
            }
        }
        state.count+=1;
        await redis.set(redisKey, JSON.stringify(state), "EX", WINDOW_SIZE)
        return {
            allowed:true,
            remainingTokens:maxTokens-state.count
        }
        
        
    }
}
