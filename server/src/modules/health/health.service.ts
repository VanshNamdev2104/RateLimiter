import mongoose from "mongoose";
import redis from "../../common/config/redis";

export class HealthService {
    async getServerHealth() {
        return {
            status : "ok",
            message : "Server is healthy",
            timestamp : new Date().toISOString()
        }

    }

    async getRedisHealth() {
        try{
            const response =await redis.ping()
            return {
                status:response === "PONG"
                     ? "HEALTHY"
                     : "UNHEALTHY",
                redis:response,
                timestamp:new Date().toISOString()
            }

        }
        catch(err:any){
            return {
                status : "DOWN",
                message : "Redis is DOWN",
                timestamp : new Date().toISOString(),
                error:err.message
            }
        }
    }
    async getDbHealth(){
        const readystate = mongoose.connection.readyState
        const states = {
            0 : "disconnected",
            1 : "connected",
            2 : "connecting",
            3 : "disconnecting"
        };
        return {
            status:readystate === 1 ? "HEALTHY" : "UNHEALTHY",
            database:states[readystate as keyof typeof states]
               
            
        }
        
    }
    async getFullHealth(){
        const redishealth = await this.getRedisHealth()
        const dbhealth = await this.getDbHealth()

        const isHealthy = redishealth.status === "HEALTHY" && dbhealth.status === "HEALTHY"
        return {
           status : isHealthy ? "healthy" : "unhealthy",
           service :{
              redis:redishealth.redis,
              database:dbhealth.database


           }
        }
    }
}