import {Request,Response} from "express"
import { HealthService } from "./health.service"

const healthservice = new HealthService()
export class healthcontroller{
    async getServerHealth(req:Request,res:Response){
        try{
            const response = await healthservice.getServerHealth()
            res.status(200).json(response)
        }
        catch(error:any){
            res.status(500).json({error:error.message})
        }
    }
    async getRedisHealth(req:Request,res:Response){
        try{
            const response = await healthservice.getRedisHealth()
            res.status(200).json(response)
        }
        catch(error:any){
            res.status(500).json({error:error.message})
        }
    }
    async getDbHealth(req:Request,res:Response){
        try{
            const response = await healthservice.getDbHealth()
            res.status(200).json(response)
        }
        catch(error:any){
            res.status(500).json({error:error.message})
        }
    }
    async getfullhealth(req:Request,res:Response){
        try{
            const response = await healthservice.getFullHealth()
            res.status(200).json(response)
        }
        catch(error:any){
            res.status(500).json({error:error.message})
        }
    }
}