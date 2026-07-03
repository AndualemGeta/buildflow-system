import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pino } from 'pino';
import { rateLimit } from 'express-rate-limit';
import { config } from './config/index.js';
import { HttpError } from './utils/errors.js';
import { pool } from './db/pool.js';

// Routes
import authRouter from './routes/auth.js';
import ordersRouter from './routes/orders.js';
import inventoryRouter from './routes/inventory.js';
import trucksRouter from './routes/trucks.js';
import dispatchRouter from './routes/dispatch.js';
import invoicesRouter from './routes/invoices.js';
import reportsRouter from './routes/reports.js';
import contractorsRouter from './routes/contractors.js';

const logger = pino({ transport: { target: 'pino-pretty' } });
const app = express();

app.use(helmet());
app.use(cors({ origin: config.frontendOrigin }));
app.use(express.json({ limit: '1mb' }));

app.use(rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
}));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRouter);
app.use('/api/contractors', contractorsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/trucks', trucksRouter);
app.use('/api/dispatch', dispatchRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/reports', reportsRouter);

app.use((_req, _res, next) => next(new HttpError('Not found', 404)));

app.use((err, req, res, _next) => {
  logger.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'Internal Server Error' : err.message });
});

const server = app.listen(config.port, () => {
  logger.info(`BuildFlow API running on port ${config.port}`);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully.');
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
});
