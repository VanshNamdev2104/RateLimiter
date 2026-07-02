import { analyticsQueue } from "../queue/analytics.queue";

export async function scheduleAnalyticsJob() {
    await analyticsQueue.upsertJobScheduler(
        "analytics-cleanup",
        {
            pattern:"0 2 * * *"
        },
        {
            name:"cleanup-job",
            data:{
                source:"scheduler",
                }
            
        }
        
    )
}