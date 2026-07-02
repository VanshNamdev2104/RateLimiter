import { env } from "./src/common/config/dotenv";
import app from "./src/app";
import logger from "./src/common/config/logger";
import connectDB from "./src/common/config/db";
import { Server } from "http";
import { AnalyticsWorker } from "./src/jobs/worker/analytics.worker";
import { scheduleAnalyticsJob } from "./src/jobs/scheduler/analytics.scheduler";
import { setupAnalyticsListener } from "./src/common/redis/listners/analytics.listner";
import { intializeSocket } from "./src/common/socket/index";


let server: Server;

const startServer = async () => {
  try {
    await connectDB();
   
    server = app.listen(env.PORT, () => {
      logger.info(
        `[Server] Running in ${env.NODE_ENV} mode on port ${env.PORT}`
      );
    });
   intializeSocket(server);
   setupAnalyticsListener();
    await scheduleAnalyticsJob()
  } catch (error) {
    logger.error("[Server] Startup failed", { error });
    process.exit(1);
  }
};

process.on("unhandledRejection", (err) => {
  logger.error("[Fatal] Unhandled Promise Rejection", { error: err });

  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on("uncaughtException", (err) => {
  logger.error("[Fatal] Uncaught Exception", { error: err });
  process.exit(1);
});

startServer();