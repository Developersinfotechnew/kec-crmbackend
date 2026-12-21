import { Schema, model, type Document, type Types } from 'mongoose';

/**
 * Webhook configuration for social media lead integrations.
 *
 * Each row stores the mapping rules for one platform. The webhook endpoint
 * validates the shared secret on every inbound request, maps the platform's
 * field names to the CRM lead fields, and creates a lead record.
 */

export interface IWebhookConfig extends Document {
  _id: Types.ObjectId;

  /** Human label, e.g. "KEC Facebook Page". */
  name: string;

  /** Platform identifier: facebook | instagram | linkedin | google_forms | other */
  platform: string;

  /** Shared secret the platform includes as a header or query param. */
  secret: string;

  /** When false the endpoint returns 404. */
  isActive: boolean;

  /**
   * Field mapping: platform field name → CRM lead field key.
   *
   * Only the CRM lead fields are valid values. Unmapped fields are left blank.
   * Built-in defaults are pre-populated on create; an admin can customise them.
   */
  fieldMap: Record<string, string>;

  /** Default owner RM assigned when the platform doesn't supply one. */
  defaultOwner: string;

  /** Default service interest when not supplied by the platform. */
  defaultService: string;

  createdBy: string;
  updatedBy: string;

  createdAt: Date;
  updatedAt: Date;
}

const webhookConfigSchema = new Schema<IWebhookConfig>(
  {
    name: { type: String, required: true, trim: true },
    platform: {
      type: String,
      required: true,
      trim: true,
      enum: ['facebook', 'instagram', 'linkedin', 'google_forms', 'other'],
      index: true,
    },
    secret: { type: String, required: true },
    isActive: { type: Boolean, default: true, index: true },
    fieldMap: { type: Schema.Types.Mixed, default: {} },
    defaultOwner: { type: String, default: '', trim: true },
    defaultService: { type: String, default: '', trim: true },
    createdBy: { type: String, default: '' },
    updatedBy: { type: String, default: '' },
  },
  {
    timestamps: true,
    collection: 'webhook_configs',
  },
);

webhookConfigSchema.index({ platform: 1, isActive: 1 });

export const WebhookConfig = model<IWebhookConfig>('WebhookConfig', webhookConfigSchema);
