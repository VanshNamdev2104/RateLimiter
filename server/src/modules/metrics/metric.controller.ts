import { Metricservice } from "./metric.service";
import { Request, Response } from "express";
const metricService = new Metricservice()


export class MetricController {
   
    async getMetrics(req:Request,res:Response) {
        const metrics = await metricService.getMetrics();
        return res.status(200).json({success:true,data:metrics})
    }  
}
export default new MetricController();