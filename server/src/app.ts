import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";
import { successResponse } from "./utils/responsehandler";
import { errorHandler, ApiError } from "./utils/errorhandler";
import logger from "./common/config/logger";
import authRouter from "./modules/auth/auth.route";
import apiRouter from "./modules/api_key/api.route";
import analyticsRouter from "./modules/analytics/analytics.route";
import dashboardRouter from "./modules/dashboard/dashboard.route";
import swaggerUi from "swagger-ui-express";
import { swaggerdoc } from "./common/config/swagger";
import healthRouter from "./modules/health/health.route";
import metricRouter from "./modules/metrics/metric.route";
import { serverAdapter , createBullBoardConfig } from "./common/config/bullboard";

const app = express();

const morganFormat = process.env.NODE_ENV === "production" ? "combined" : "dev";
app.use(
    morgan(morganFormat, {
        stream: {
            write: (message: string) => logger.info(message.trim()),
        },
    })
);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerdoc));

createBullBoardConfig();



app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));
app.use(helmet());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", async (req, res, next) => {
    try {
        successResponse(res, "Health check passed", { status: "OK" });
    } catch (error) {
        next(error);
    }
});

app.use("/api/auth", authRouter);
app.use("/api/apikey", apiRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/health",healthRouter);
app.use("/api/metrics",metricRouter);
app.use("/admin/queues", serverAdapter.getRouter());

app.use((req, res, next) => {
    next(new ApiError(404, `Route ${req.originalUrl} not found`));
});
app.use(errorHandler);

export default app;
