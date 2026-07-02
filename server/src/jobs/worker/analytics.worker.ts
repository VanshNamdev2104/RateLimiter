import { Worker } from "bullmq";
import { bullconnection } from "../../common/config/bullmq";
import { Analytics } from "../../modules/models/analitics.model";

export const AnalyticsWorker = 
   new Worker (
    "analytics-cleanup",
    async job=>{
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate()-90);
        
        const result = await Analytics.deleteMany(
            { createdAt: { $lt: cutoff } }
            );
            
            return result.deletedCount;
        
    },
   { connection: bullconnection });
   

