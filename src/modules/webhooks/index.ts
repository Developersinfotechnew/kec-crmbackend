export { WebhookConfig } from './webhook-config.model.js';
export { ADAPTERS, type NormalisedLead } from './adapters.js';
export { ingestLead } from './webhook.service.js';
export {
  webhookLeadController,
  webhookVerifyController,
} from './webhook.controller.js';
export { webhookRouter } from './webhook.routes.js';
