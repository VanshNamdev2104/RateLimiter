import {Router} from "express"
import { healthcontroller } from "./health.controller"
const router = Router()
const healthController = new healthcontroller()

router.get("/",healthController.getServerHealth)
router.get("/redis",healthController.getRedisHealth)
router.get("/db",healthController.getDbHealth)
router.get("/full",healthController.getfullhealth)

export default router