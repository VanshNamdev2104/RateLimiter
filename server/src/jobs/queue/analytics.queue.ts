import { Queue } from "bullmq";
import { bullconnection } from "../../common/config/bullmq";

export const analyticsQueue =
 new Queue("analytics-cleanup",
    {
        connection: bullconnection
    });

