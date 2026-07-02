import { ExpressAdapter } from "@bull-board/express";
import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { analyticsQueue } from "../../jobs/queue/analytics.queue";

const serverAdapter = new ExpressAdapter();

serverAdapter.setBasePath("/admin/queues")

export const createBullBoardConfig = () => {
createBullBoard({
    queues:[new BullMQAdapter(analyticsQueue)],
    serverAdapter:serverAdapter,
    options:{
        uiConfig:{
            boardTitle:"Token Bucket"
        }
    }
})


}
export {serverAdapter}