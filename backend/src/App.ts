import express from "express";
import cors from "cors";
import swaggerUI from "swagger-ui-express";
import postsRouter from "./routes/Posts";
import healthRouter from "./routes/Health";
import { errorHandler } from "./middleware/ErrorHandler";
import {swaggerSpec} from "./config/Swagger";
import requestLogger from "./middleware/RequestLogger";


const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Routes
app.use("/api/posts", postsRouter);
app.use("/api/health", healthRouter);

// Swagger UI
app.use("/api/docs", swaggerUI.serve, swaggerUI.setup(swaggerSpec));

// Error handling middleware
app.use(errorHandler);

export { app };