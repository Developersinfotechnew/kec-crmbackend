import { Schema } from 'mongoose';

/**
 * Permission catalogue.
 *
 * One flat list of `module:action` strings. Roles pick from this list; the
 * frontend reads it to build the admin permission matrix.
 *
 * The actions are the same five everywhere: view, create, update, delete,
 * approve. A module that needs a sixth action adds it here, once.
 *
 * CRM module keys:
 *   - `crm`        the dashboard (tiles read live registers)
 *   - `client`     company master
 *   - `lead`       pre-deal interest
 *   - `deal`       sales pipeline
 *   - `tender`     RFP / bid
 *   - `quotation`  offer against a deal or tender
 *   - `campaign`   outbound acquisition
 *   - `note`       polymorphic memo
 *   - `calendar`   entity events
 *   - `contract`   signed scope
 *   - `invoice`    billing
 *   - `payment`    collection
 *   - `recurring`  repeating invoice plan
 *   - `employee`   KEC sales staff
 *   - `project`    projects hub
 *   - `contact`    client contacts
 *   - `proposal`   technical/commercial proposals
 *   - `complaint`  client service requests
 *   - `sla`        service-level agreements
 *   - `accountplan` annual/rolling account plans
 *   - `communication` email, call, meeting log
 *   - `renewal`    contract renewal tracking
 *   - `competitor` competitor tracking
 */
export const ACTIONS = ['view', 'create', 'update', 'delete', 'approve'] as const;
export type Action = (typeof ACTIONS)[number];

/** Modules that appear in the permission matrix and in the nav catalogue. */
export const MODULES = [
  'crm',
  'client',
  'project',
  'lead',
  'deal',
  'tender',
  'quotation',
  'proposal',
  'competitor',
  'campaign',
  'note',
  'calendar',
  'contract',
  'invoice',
  'payment',
  'recurring',
  'employee',
  'contact',
  'complaint',
  'sla',
  'accountplan',
  'communication',
  'renewal',
  'admin',
  'payment_milestone',
  'project_document',
  'deletion_request',
  'email_template',
  'email_log',
  'target',
  'kec_division',
] as const;
export type Module = (typeof MODULES)[number];

/**
 * The CRM is a single app. Every module lives in one suite, `shared`, so the
 * sidebar has no service-line tabs. If the CRM ever splits into suites, this
 * map is the only thing that grows.
 */
export const MODULE_SUITE: Record<Module, 'shared'> = {
  crm: 'shared',
  client: 'shared',
  project: 'shared',
  lead: 'shared',
  deal: 'shared',
  tender: 'shared',
  quotation: 'shared',
  proposal: 'shared',
  competitor: 'shared',
  campaign: 'shared',
  note: 'shared',
  calendar: 'shared',
  contract: 'shared',
  invoice: 'shared',
  payment: 'shared',
  recurring: 'shared',
  employee: 'shared',
  contact: 'shared',
  complaint: 'shared',
  sla: 'shared',
  accountplan: 'shared',
  communication: 'shared',
  renewal: 'shared',
  admin: 'shared',
  payment_milestone: 'shared',
  project_document: 'shared',
  deletion_request: 'shared',
  email_template: 'shared',
  email_log: 'shared',
  target: 'shared',
  kec_division: 'shared',
};

export const PERMISSIONS: string[] = MODULES.flatMap((module) =>
  ACTIONS.map((action) => `${module}:${action}`),
);

export function permissionOf(module: string, action: Action): string {
  return `${module}:${action}`;
}

export function hasPermission(granted: readonly string[], needed: string): boolean {
  return granted.includes(needed);
}

/** Schema used by validateBody for the role editor. */
export const permissionEntrySchema = new Schema(
  {
    permission: {
      type: String,
      required: true,
      enum: PERMISSIONS,
    },
  },
  { _id: false },
);
