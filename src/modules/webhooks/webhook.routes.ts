import { Router } from 'express';

import { asyncHandler } from '../../core/middleware/index.js';
import {
  webhookLeadController,
  webhookVerifyController,
} from './webhook.controller.js';

export const webhookRouter = Router();

// Meta (Facebook / Instagram) verification
webhookRouter.get('/leads/:platform/:secret', asyncHandler(webhookVerifyController));

// Accept lead payloads — no auth middleware, secret is in the URL path
webhookRouter.post('/leads/:platform/:secret', asyncHandler(webhookLeadController));
