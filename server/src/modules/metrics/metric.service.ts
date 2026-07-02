import { ApiKey } from "../models/apikey.model";
import { User } from "../models/user.model";
import { Analytics } from "../models/analitics.model";


export class Metricservice {
    async getMetrics()
 {
    const[
         totalRequests,
            allowedRequests,
            blockedRequests,
            activeApiKeys,
            totalUsers
    ] = await Promise.all([
        Analytics.countDocuments(),
        Analytics.countDocuments({ allowed: true }),
        Analytics.countDocuments({ allowed: false }),
        ApiKey.countDocuments({ isActive: true }),
        User.countDocuments()
     ]);
     return {
        uptime: process.uptime(),
        totalRequests,
        allowedRequests,
        blockedRequests,
        activeApiKeys,
        totalUsers,
        memoryUsage: process.memoryUsage(),
        nodeVersion:process.version
       
        
     }

 }
}