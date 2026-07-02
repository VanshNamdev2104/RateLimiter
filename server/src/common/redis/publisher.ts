import redis from "../config/redis";


const publishEvent = (channel: string, payload: unknown) => {
    redis.publish(channel, JSON.stringify(payload))
}

export default publishEvent;