import { MODULES, PERMISSIONS } from './permissions.js';

/**
 * Role catalogue seed.
 *
 * Lives here rather than in scripts/seed.ts because the roles are not only
 * seeded once - the app syncs them on every boot so that a role added by an
 * operator to the codebase shows up without a manual seed run. See
 * seed-sync.ts.
 *
 * Roles per PDF requirements:
 *   - CRM Head (Super Admin): full access, user management, lead assignment, target setting
 *   - Department Head: access to department projects, payment tracking, team monitoring
 *   - Relationship Manager: only assigned leads/deals/follow-ups
 *   - Accounts Team: payment module, invoices, collections, payment milestones
 */

export interface RoleSeed {
  name: string;
  label: string;
  description: string;
  projectScopeAll: boolean;
  approvalLimit: number;
  permissions: string[];
}

/** Core CRM modules (non-admin) for constructing permission arrays. */
const CRM_MODULES = MODULES.filter((m) => m !== 'admin') as string[];

/** View access to all CRM modules. */
const VIEW_ALL = [...CRM_MODULES.map((m) => `${m}:view`)];

export const ROLES: RoleSeed[] = [
  {
    name: 'superadmin',
    label: 'CRM Head',
    description: 'Full access: create, edit, delete, assign, approve. Manages leads, users, roles, targets. The CRM Administrator / CRM Head.',
    projectScopeAll: true,
    approvalLimit: Number.MAX_SAFE_INTEGER,
    permissions: PERMISSIONS.filter((p) => p !== 'admin:create'),
  },
  {
    name: 'departmenthead',
    label: 'Department Head',
    description: 'Access to department projects, client communication, payment tracking, team monitoring. No user management.',
    projectScopeAll: true,
    approvalLimit: Number.MAX_SAFE_INTEGER,
    permissions: [
      ...VIEW_ALL,
      'project:create', 'project:update',
      'client:create', 'client:update',
      'contact:create', 'contact:update',
      'contract:create', 'contract:update',
      'invoice:view', 'invoice:update',
      'payment:view', 'payment:create', 'payment:update', 'payment:approve',
      'communication:create', 'communication:update',
      'note:create', 'note:update',
      'calendar:create', 'calendar:update',
      'document:view', 'document:create', 'document:update',
      'payment_milestone:view', 'payment_milestone:create', 'payment_milestone:update',
      'project_document:view', 'project_document:create', 'project_document:update',
      'deletion_request:view', 'deletion_request:approve',
      'target:view', 'target:create', 'target:update',
    ],
  },
  {
    name: 'relationshipmanager',
    label: 'Relationship Manager',
    description: 'Access only to assigned leads, assigned deals, follow-up activities, and own communications.',
    projectScopeAll: false,
    approvalLimit: 0,
    permissions: [
      'lead:view', 'lead:create', 'lead:update',
      'deal:view', 'deal:create', 'deal:update',
      'client:view',
      'contact:view',
      'communication:view', 'communication:create', 'communication:update',
      'note:view', 'note:create', 'note:update',
      'calendar:view', 'calendar:create', 'calendar:update',
      'project:view',
      'document:view',
      'payment_milestone:view',
      'project_document:view',
      'target:view',
      'crm:view',
    ],
  },
  {
    name: 'saleshead',
    label: 'Sales Head',
    description: 'Owns the full pipeline: leads through collection. Approves deals, contracts, proposals and invoices without limit.',
    projectScopeAll: true,
    approvalLimit: Number.MAX_SAFE_INTEGER,
    permissions: [
      ...VIEW_ALL,
      'lead:create', 'lead:update', 'lead:approve',
      'deal:create', 'deal:update', 'deal:approve',
      'tender:create', 'tender:update',
      'quotation:create', 'quotation:update',
      'proposal:create', 'proposal:update',
      'contract:create', 'contract:update', 'contract:approve',
      'invoice:create', 'invoice:update', 'invoice:approve',
      'payment:create', 'payment:update', 'payment:approve',
      'recurring:create', 'recurring:update',
      'complaint:create', 'complaint:update',
      'communication:create', 'communication:update',
      'note:create', 'note:update',
      'calendar:create', 'calendar:update',
      'payment_milestone:view', 'payment_milestone:create', 'payment_milestone:update',
      'project_document:view', 'project_document:create', 'project_document:update',
      'deletion_request:view',
      'target:view', 'target:create', 'target:update',
    ],
  },
  {
    name: 'salesengineer',
    label: 'Sales Engineer',
    description: 'Runs their own territory: raises leads, deals, proposals, tenders and notes. Reads every register; edits the rows they own.',
    projectScopeAll: true,
    approvalLimit: 0,
    permissions: [
      ...VIEW_ALL,
      'lead:create', 'lead:update',
      'deal:create', 'deal:update',
      'tender:create', 'tender:update',
      'quotation:create', 'quotation:update',
      'proposal:create', 'proposal:update',
      'complaint:create', 'complaint:update',
      'communication:create', 'communication:update',
      'note:create', 'note:update',
      'calendar:create', 'calendar:update',
    ],
  },
  {
    name: 'accountmanager',
    label: 'Account Manager',
    description: 'Owns existing-client work: clients, contacts, contracts, invoices, payments, recurring, SLAs, account plans, renewals and campaigns. Read access to the pipeline.',
    projectScopeAll: true,
    approvalLimit: 0,
    permissions: [
      ...VIEW_ALL,
      'client:create', 'client:update',
      'contact:create', 'contact:update',
      'project:create', 'project:update',
      'contract:create', 'contract:update',
      'invoice:create', 'invoice:update',
      'payment:create', 'payment:update',
      'recurring:create', 'recurring:update',
      'sla:create', 'sla:update',
      'accountplan:create', 'accountplan:update',
      'renewal:create', 'renewal:update',
      'campaign:create', 'campaign:update',
      'complaint:create', 'complaint:update',
      'communication:create', 'communication:update',
      'note:create', 'note:update',
      'calendar:create', 'calendar:update',
    ],
  },
  {
    name: 'finance',
    label: 'Accounts Team',
    description: 'Chases collection: invoices, payments, payment milestones and recurring plans. Read-only elsewhere. No deletion rights.',
    projectScopeAll: true,
    approvalLimit: 0,
    permissions: [
      ...VIEW_ALL,
      'invoice:create', 'invoice:update', 'invoice:approve',
      'payment:create', 'payment:update', 'payment:approve',
      'recurring:create', 'recurring:update',
      'payment_milestone:view', 'payment_milestone:create', 'payment_milestone:update',
      'project_document:view',
      'communication:view',
    ],
  },
  {
    name: 'ceo',
    label: 'CEO',
    description: 'Sees everything in the CRM. Approves without limit.',
    projectScopeAll: true,
    approvalLimit: Number.MAX_SAFE_INTEGER,
    permissions: PERMISSIONS.filter((p) => !p.startsWith('admin:delete')),
  },
  {
    name: 'developer',
    label: 'Developer',
    description: 'Creates user accounts and approves logins. Reads every module. No write to business modules.',
    projectScopeAll: true,
    approvalLimit: 0,
    permissions: [
      ...MODULES.map((m) => `${m}:view`),
      'admin:view',
      'admin:create',
      'admin:update',
      'admin:approve',
    ],
  },
];
