const express = require('express');
import { Request, Response } from 'express';
import { serve } from 'inngest/express';
import { inngest } from './inngest';
import { functions as inngestFunctions } from './inngest/functions';
import { logger } from './utils/logger';
import { connectDB } from './utils/db';
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import authRoutes from "./routes/auth";
import { errorHandler } from './middlewares/errorHandler';

dotenv.config();

const app = express();

//middleware
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
const PORT = 3000;

// parse json body
app.use(express.json());

app.use("/api/inngest", serve({ client: inngest, functions: inngestFunctions }));

app.get('/', (req: Request, res: Response) => {
  res.send('Hello World');
});

app.get('/api/chat', (req: Request, res: Response) => {
  res.send('Hi, how may I help you today?');
});

// routes
app.use("/auth", authRoutes);

//error handling
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB()
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
      logger.info(
        `Inngest endpoint is available at http:localhost:${PORT}/api/inngest`
      );
    });
  } catch (error) {
    logger.error('Failed starting server', error);
    process.exit(1);
  }
}

startServer();

// app.listen(port, () => {
//   console.log(`Server is running on port ${port}`);
// });