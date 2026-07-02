import {Router} from "express";
import metricController from "./metric.controller";
import { authenticateUser } from "../../common/middlewares/auth.middleware";
import { authorizeRoles } from "../../common/middlewares/role.middleware";
const router = Router();


router.get("/",authenticateUser,authorizeRoles("admin"),metricController.getMetrics);

export default router
