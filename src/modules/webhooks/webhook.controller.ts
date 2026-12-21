import type { Request, Response } from 'express';

import { errors } from '../../core/errors/index.js';
import { logger } from '../../core/logger/index.js';
import { WebhookConfig } from './webhook-config.model.js';
import { ingestLead } from './webhook.service.js';

/**
 * POST /api/webhook/leads/:platform/:secret
 *
 * Accepts lead payloads from social media platforms without a JWT.
 * The secret in the URL must match an active webhook config row.
 *
 * Supported platforms: facebook, instagram, linkedin, google_forms, other
 */
export async function webhookLeadController(req: Request, res: Response): Promise<void> {
  const platform = typeof req.params.platform === 'string' ? req.params.platform : '';
  const secret = typeof req.params.secret === 'string' ? req.params.secret : '';

  if (!platform || !secret) {
    res.status(400).json({ ok: false, error: { code: 'VALIDATION', message: 'platform and secret are required in the URL' } });
    return;
  }

  // Find an active config matching platform + secret
  const config = await WebhookConfig.findOne({ platform, secret, isActive: true }).exec();
  if (!config) {
    logger.warn({ platform, ip: req.ip }, 'webhook: rejected — invalid secret or inactive config');
    res.status(401).json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Invalid or inactive webhook' } });
    return;
  }

  try {
    const result = await ingestLead(config, req.body);

    if (result === null) {
      // Lead was skipped (empty company) — return 200 so the platform
      // doesn't retry, but with a note.
      res.status(200).json({ ok: true, data: { skipped: true, reason: 'empty company' } });
      return;
    }

    res.status(201).json({ ok: true, data: { ref: result.ref } });
  } catch (err) {
    logger.error({ err, configId: config._id, platform }, 'webhook: ingest failed');
    res.status(500).json({ ok: false, error: { code: 'SERVER', message: 'Lead ingestion failed' } });
  }
}

/**
 * GET /api/webhook/leads/:platform/:secret
 *
 * Meta (Facebook/Instagram) verifies the endpoint with a GET before sending
 * real traffic. We echo back the hub.challenge query parameter.
 */
export async function webhookVerifyController(req: Request, res: Response): Promise<void> {
  const platform = typeof req.params.platform === 'string' ? req.params.platform : '';
  const secret = typeof req.params.secret === 'string' ? req.params.secret : '';

  const config = await WebhookConfig.findOne({ platform, secret, isActive: true }).exec();
  if (!config) {
    res.status(401).json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Invalid webhook secret' } });
    return;
  }

  const challenge = typeof req.query['hub.challenge'] === 'string' ? req.query['hub.challenge'] : '';
  res.status(200).set('Content-Type', 'text/plain').send(challenge);
}
