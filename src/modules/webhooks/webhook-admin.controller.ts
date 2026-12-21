import type { Request, Response } from 'express';

import { errors } from '../../core/errors/index.js';
import { WebhookConfig } from '../webhooks/webhook-config.model.js';

/**
 * Admin CRUD for social media webhook configs.
 *
 * Gated on `admin:view` (list/get) and `admin:update` (create/patch/delete).
 * The webhook route itself is separate and unauthenticated — the shared secret
 * is its only gate.
 */

function actorOf(req: Request) {
  const user = req.user;
  if (!user) throw errors.unauthenticated();
  return { id: user.id, email: user.email, role: user.role };
}

export async function listWebhookConfigsController(_req: Request, res: Response): Promise<void> {
  const configs = await WebhookConfig.find({}).sort({ platform: 1, createdAt: -1 }).exec();
  res.json({
    ok: true,
    data: configs.map((c) => ({
      id: String(c._id),
      name: c.name,
      platform: c.platform,
      secret: maskSecret(c.secret),
      isActive: c.isActive,
      fieldMap: c.fieldMap,
      defaultOwner: c.defaultOwner,
      defaultService: c.defaultService,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    })),
  });
}

export async function createWebhookConfigController(req: Request, res: Response): Promise<void> {
  const actor = actorOf(req);
  const body = req.body as Record<string, unknown>;

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const platform = typeof body.platform === 'string' ? body.platform.trim() : '';
  const secret = typeof body.secret === 'string' ? body.secret.trim() : '';
  const defaultOwner = typeof body.defaultOwner === 'string' ? body.defaultOwner.trim() : '';
  const defaultService = typeof body.defaultService === 'string' ? body.defaultService.trim() : '';
  const fieldMap = (body.fieldMap as Record<string, string>) ?? {};

  if (!name) throw errors.validation('Name is required');
  if (!platform) throw errors.validation('Platform is required');
  if (!secret) throw errors.validation('Secret is required');

  const config = await WebhookConfig.create({
    name,
    platform,
    secret,
    fieldMap,
    defaultOwner,
    defaultService,
    createdBy: actor.email,
    updatedBy: actor.email,
  });

  res.status(201).json({
    ok: true,
    data: {
      id: String(config._id),
      name: config.name,
      platform: config.platform,
      secret: maskSecret(config.secret),
      isActive: config.isActive,
      fieldMap: config.fieldMap,
      defaultOwner: config.defaultOwner,
      defaultService: config.defaultService,
    },
  });
}

export async function updateWebhookConfigController(req: Request, res: Response): Promise<void> {
  const id = req.params.id;
  if (!id) throw errors.validation('id is required');

  const config = await WebhookConfig.findById(id).exec();
  if (!config) throw errors.notFound('Webhook config not found');

  const body = req.body as Partial<Record<string, unknown>>;

  if (typeof body.name === 'string') config.name = body.name.trim();
  if (typeof body.platform === 'string') config.platform = body.platform.trim();
  if (typeof body.secret === 'string') config.secret = body.secret.trim();
  if (typeof body.defaultOwner === 'string') config.defaultOwner = body.defaultOwner.trim();
  if (typeof body.defaultService === 'string') config.defaultService = body.defaultService.trim();
  if (body.fieldMap && typeof body.fieldMap === 'object') config.fieldMap = body.fieldMap as Record<string, string>;
  if (typeof body.isActive === 'boolean') config.isActive = body.isActive;

  config.updatedBy = req.user?.email ?? config.updatedBy;
  await config.save();

  res.json({
    ok: true,
    data: {
      id: String(config._id),
      name: config.name,
      platform: config.platform,
      secret: maskSecret(config.secret),
      isActive: config.isActive,
      fieldMap: config.fieldMap,
      defaultOwner: config.defaultOwner,
      defaultService: config.defaultService,
    },
  });
}

export async function deleteWebhookConfigController(req: Request, res: Response): Promise<void> {
  const id = req.params.id;
  if (!id) throw errors.validation('id is required');

  const config = await WebhookConfig.findById(id).exec();
  if (!config) throw errors.notFound('Webhook config not found');

  await config.deleteOne();

  res.json({ ok: true, data: { id: String(config._id) } });
}

function maskSecret(secret: string): string {
  if (secret.length <= 4) return '****';
  return secret.slice(0, 4) + '****';
}
