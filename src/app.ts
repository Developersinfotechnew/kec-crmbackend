import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
// helmet v8 ESM entry exports the factory as the default export. Under NodeNext
// type resolution in some build environments the call signature is lost, so we
// widen through `any` to keep both the type check and the runtime import clean.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const createHelmet = helmet as any;
import { pinoHttp } from 'pino-http';

import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './core/middleware/index.js';
import { logger } from './core/logger/index.js';
import { authRouter } from './modules/admin/auth.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { navRouter } from './modules/admin/nav.routes.js';
import { notificationRouter } from './modules/notifications/notification.routes.js';
import { recordRouter } from './modules/records/record.routes.js';
import { uploadRouter } from './modules/uploads/upload.routes.js';
import { healthRouter } from './modules/health/health.routes.js';
import { webhookRouter } from './modules/webhooks/webhook.routes.js';

/**
 * Express application.
 *
 * Middleware order is the security order:
 *   1. helmet      response headers
 *   2. cors        origin allowlist
 *   3. body parser bounded size
 *   4. request log
 *   5. routes      each route applies authenticate, requirePerm, scopeProjects
 *   6. 404
 *   7. error
 */
export function createApp(): express.Express {
  const app = express();

  // Do not advertise the framework. Express answers with X-Powered-By by default.
  app.disable('x-powered-by');

  // No etags, no store, on every API response. A 304 would serve one user's
  // data to another who logs in next on the same browser, so the conditional
  // request path is removed entirely.
  app.disable('etag');

  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      res.setHeader('Cache-Control', 'no-store, max-age=0, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
    }
    next();
  });

  app.use(
    createHelmet({
      ...(env.isProduction ? {} : { contentSecurityPolicy: false }),
      crossOriginResourcePolicy: { policy: 'same-site' },
      hsts: env.isProduction ? { maxAge: 31_536_000, includeSubDomains: true } : false,
    }),
  );

  app.use(
    cors({
      origin: env.corsOrigin.split(',').map((o) => o.trim()),
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 600,
    }),
  );

  // express.json() only reads application/json bodies, so a multipart upload
  // passes through untouched and the uploads module reads the stream itself.
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(cookieParser());

  app.use(
    pinoHttp({
      logger,
      autoLogging: {
        ignore: (req) => req.url === '/api/health',
      },
      customLogLevel: (_req, res, err) => {
        if (err || res.statusCode >= 500) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
      },
      redact: ['req.headers.cookie', 'req.headers.authorization', 'res.headers["set-cookie"]'],
    }),
  );

  app.use('/api/health', healthRouter);
  app.use('/api/webhook', webhookRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/nav', navRouter);
  app.use('/api/notifications', notificationRouter);
  app.use('/api/records', recordRouter);
  app.use('/api/uploads', uploadRouter);

  app.get('/api', (_req, res) => {
    res.json({ ok: true, data: { name: 'kec-crm-api', version: '0.1.0' } });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
