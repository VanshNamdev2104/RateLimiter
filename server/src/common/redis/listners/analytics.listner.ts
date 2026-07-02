import { subscriber } from "../subscriber";
import { CHANNELS } from "../channel";
import { getIO } from "../../socket/index";

export const setupAnalyticsListener = () => {
    subscriber.subscribe(CHANNELS.ANALYTICS, (err, count) => {
        if (err) {
            console.error("Failed to subscribe to analytics channel", err)
        } else {
            console.log(`Subscribed to ${count} analytics channels`)
        }
    })

    subscriber.on('message', (channel, message) => {
        if (channel === CHANNELS.ANALYTICS) {
            const payload = JSON.parse(message)
            console.log("Received analytics event:", payload)
            getIO().emit(CHANNELS.ANALYTICS,payload);
        }
    })
}