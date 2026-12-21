import { logger } from '../../core/logger/index.js';
import { getTypeOrFail } from '../records/record.service.js';
import { createRecord } from '../records/record.service.js';
import type { IRecordType } from '../records/record-type.model.js';
import type { IWebhookConfig } from './webhook-config.model.js';
import { WebhookConfig } from './webhook-config.model.js';
import { ADAPTERS } from './adapters.js';
import type { NormalisedLead } from './adapters.js';

/**
 * Webhook service.
 *
 * One call: validate the secret, normalise the payload, create the lead.
 * No record is created if the mapping produces an empty company name.
 */

export async function ingestLead(
  config: IWebhookConfig,
  rawPayload: unknown,
): Promise<{ ref: string } | null> {
  const payload = rawPayload as Record<string, unknown>;

  // --- 1. normalise via platform adapter ---
  const adapterFn = ADAPTERS[config.platform] as ((payload: Record<string, unknown>) => NormalisedLead) | undefined;
  if (!adapterFn) throw new Error(`No adapter for platform: ${config.platform}`);
  const lead = adapterFn(payload);

  // Apply admin-defined field-map overrides
  const fieldMap = (config.fieldMap as Record<string, string>) ?? {};
  for (const [platformField, crmField] of Object.entries(fieldMap)) {
    const value = pick(payload, [platformField]);
    if (value && crmField in lead) {
      (lead as unknown as Record<string, unknown>)[crmField] = value;
    }
  }

  // --- 2. defaults from config ---
  if (!lead.owner && config.defaultOwner) lead.owner = config.defaultOwner;
  if (!lead.service && config.defaultService) lead.service = config.defaultService;

  // --- 3. guard: skip silently if company is empty ---
  if (!lead.company.trim()) {
    logger.warn({ configId: config._id, platform: config.platform }, 'webhook: lead skipped — empty company');
    return null;
  }

  // --- 4. resolve the leads type ---
  const type = await getTypeOrFail('leads');

  // --- 5. coerce values to match each field's declared type ---
  const data: Record<string, unknown> = {};
  for (const field of type.fields) {
    const raw = (lead as unknown as Record<string, unknown>)[field.key];
    if (field.type === 'boolean') {
      data[field.key] = Boolean(raw);
    } else if (field.type === 'currency' || field.type === 'number') {
      data[field.key] = typeof raw === 'number' ? raw : 0;
    } else if (field.type === 'status') {
      data[field.key] = typeof raw === 'string' && raw ? raw : field.options[0] ?? '';
    } else {
      data[field.key] = typeof raw === 'string' ? raw : '';
    }
  }

  // --- 6. create the lead ---
  const WEBHOOK_ACTOR = {
    id: 'webhook',
    email: 'webhook@kec.local',
    name: 'Social Media Webhook',
  };

  const record = await createRecord(type, { data }, WEBHOOK_ACTOR);

  logger.info(
    { configId: String(config._id), platform: config.platform, ref: record.ref, company: lead.company },
    'webhook: lead created',
  );

  return { ref: record.ref };
}

/** Read a value from a flat object, trying each key in order. */
function pick(obj: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return '';
}
