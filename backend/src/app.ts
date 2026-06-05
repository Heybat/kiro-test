import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { requestIdMiddleware } from './middleware/requestId';
import { errorMiddleware } from './middleware/error';
import routes from './routes';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

// Request parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request ID for tracing
app.use(requestIdMiddleware);

// HTTP request logging
app.use(morgan('combined'));

// Routes
app.use(routes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global error handler (must be last)
app.use(errorMiddleware);

export default app;
