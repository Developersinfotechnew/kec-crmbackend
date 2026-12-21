import type { IRecordField } from './record-type.model.js';

/**
 * Seed record types.
 *
 * These are the registers the CRM screens render. They are seeded as system
 * types: an admin can edit their fields and deactivate them, but not delete
 * them, because a screen links to each by key.
 *
 * A new register is a seed row here + a nav row + a permission module. The
 * list grows one module at a time as the CRM pipeline is built out.
 */

export interface RecordTypeSeed {
  key: string;
  label: string;
  description: string;
  permissionModule: string;
  suite: 'shared';
  icon: string;
  refPrefix: string;
  titleField: string;
  fields: IRecordField[];
}

/** Small builder so the field list stays readable. */
function f(
  key: string,
  label: string,
  type: IRecordField['type'],
  rest: Partial<IRecordField> = {},
): IRecordField {
  return {
    key,
    label,
    type,
    required: rest.required ?? false,
    options: rest.options ?? [],
    refType: rest.refType ?? '',
    align: rest.align ?? 'left',
    listColumn: rest.listColumn ?? true,
    defaultValue: rest.defaultValue ?? '',
    sortOrder: rest.sortOrder ?? 100,
    // Validation constraints — omitted keys stay undefined (no constraint).
    ...(rest.min !== undefined ? { min: rest.min } : {}),
    ...(rest.max !== undefined ? { max: rest.max } : {}),
    ...(rest.maxLen !== undefined ? { maxLen: rest.maxLen } : {}),
    ...(rest.pattern !== undefined ? { pattern: rest.pattern } : {}),
    // Inline table fields declare their row keys.
    ...(rest.tableColumns !== undefined ? { tableColumns: rest.tableColumns } : {}),
    // A select points at a source register and the form loads its live rows.
    ...(rest.optionsFrom !== undefined ? { optionsFrom: rest.optionsFrom } : {}),
  };
}

export const RECORD_TYPE_SEED: RecordTypeSeed[] = [
  // ---------------------------------------------------------------------
  // Build step 2 — the core pipeline: clients, leads, deals.
  // Money is whole-number ₹ lakhs everywhere.
  // ---------------------------------------------------------------------
  {
    key: 'clients',
    label: 'Clients',
    description:
      'Company master. Prospects convert into clients; signed work lives on contracts later in the pipeline.',
    permissionModule: 'client',
    suite: 'shared',
    icon: 'users',
    refPrefix: 'CLI',
    titleField: 'name',
    fields: [
      f('name', 'Company', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('code', 'Client code', 'text', { listColumn: true, sortOrder: 20 }),
      f('industry', 'Industry', 'select', {
        options: ['Sugar mill', 'CBG park', 'Agro processing', 'Dairy', 'Food processing', 'OEM', 'Other'],
        listColumn: true,
        sortOrder: 30,
      }),
      f('region', 'Region', 'select', {
        options: ['North', 'West', 'East', 'South', 'Central', 'Other'],
        listColumn: true,
        sortOrder: 40,
      }),
      f('contactName', 'Primary contact', 'text', { listColumn: true, sortOrder: 50 }),
      f('contactEmail', 'Contact email', 'text', { listColumn: false, sortOrder: 60 }),
      f('contactPhone', 'Contact phone', 'text', { listColumn: false, sortOrder: 70 }),
      f('creditTerms', 'Credit terms', 'text', { listColumn: true, sortOrder: 80 }),
      f('source', 'Source', 'select', {
        options: ['Tender portal', 'Referral', 'Website', 'Expo', 'Existing client', 'Other'],
        defaultValue: 'Website',
        listColumn: true,
        sortOrder: 90,
      }),
      f('status', 'Status', 'status', {
        options: ['Prospect', 'Client', 'Inactive'],
        required: true,
        defaultValue: 'Prospect',
        align: 'right',
        listColumn: true,
        sortOrder: 100,
      }),
    ],
  },
  {
    key: 'leads',
    label: 'Leads',
    description:
      'Pre-deal interest: company, source, service interest, owner, status. A Deal Won lead converts into a deal after first payment.',
    permissionModule: 'lead',
    suite: 'shared',
    icon: 'target',
    refPrefix: 'LD',
    titleField: 'company',
    fields: [
      f('company', 'Company', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('contact', 'Contact person', 'text', { listColumn: true, sortOrder: 20 }),
      f('contactEmail', 'Contact email', 'text', { listColumn: false, sortOrder: 22 }),
      f('contactPhone', 'Contact phone', 'text', { listColumn: false, sortOrder: 24 }),
      f('source', 'Lead source', 'select', {
        required: true,
        options: ['Social Media', 'Company Website', 'Google Ads', 'Referral', 'Manual Entry', 'Events & Exhibitions', 'Direct Enquiry', 'Other'],
        defaultValue: 'Manual Entry',
        listColumn: true,
        sortOrder: 30,
      }),
      f('service', 'Service interest', 'select', {
        options: ['PMC', 'EPTP', 'EPC', 'O&M', 'Turnkey Project', 'KEC Business', 'Other'],
        listColumn: true,
        sortOrder: 35,
      }),
      f('owner', 'Assigned RM', 'text', { required: true, listColumn: true, sortOrder: 40 }),
      f('value', 'Indicative value (₹L)', 'currency', { align: 'right', listColumn: true, sortOrder: 45, min: 0 }),
      f('meetingNotes', 'Meeting notes / Discussion summary', 'textarea', { listColumn: false, sortOrder: 50 }),
      f('nextActionDate', 'Next action date', 'date', { listColumn: true, sortOrder: 55 }),
      f('followUpStatus', 'Follow-up status', 'select', {
        options: ['Scheduled', 'In Progress', 'Completed', 'No Response'],
        defaultValue: 'Scheduled',
        listColumn: true,
        sortOrder: 60,
      }),
      f('lastUpdated', 'Last update', 'date', { listColumn: true, sortOrder: 65 }),
      f('escalated', 'Escalated to dept head', 'boolean', { defaultValue: 'false', listColumn: true, sortOrder: 70 }),
      f('convertedDeal', 'Converted to deal', 'text', { listColumn: false, sortOrder: 75 }),
      f('firstPaymentReceived', 'First payment received', 'boolean', { defaultValue: 'false', listColumn: true, sortOrder: 80 }),
      f('status', 'Status', 'status', {
        options: ['New Lead', 'Contacted', 'Follow-Up Scheduled', 'Online Meeting Conducted', 'Site / Plant Visit Scheduled', 'Proposal Submitted', 'Negotiation Stage', 'Lead Lost', 'Converted to Deal'],
        required: true,
        defaultValue: 'New Lead',
        align: 'right',
        listColumn: true,
        sortOrder: 90,
      }),
    ],
  },
  {
    key: 'deals',
    label: 'Deals',
    description:
      'The sales pipeline: client, service line, value in ₹ lakhs, probability, stage and loss reason. A Won deal links its contract. Deal Won only after first payment confirmation.',
    permissionModule: 'deal',
    suite: 'shared',
    icon: 'trending-up',
    refPrefix: 'DL',
    titleField: 'title',
    fields: [
      f('title', 'Deal', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('division', 'Division', 'select', {
        required: true,
        options: ['KEC Projects', 'Kisan Experience Centre'],
        defaultValue: 'KEC Projects',
        listColumn: true,
        sortOrder: 25,
      }),
      f('natureOfWork', 'Nature of work', 'select', {
        required: true,
        options: ['PMC', 'EPTP', 'EPC', 'O&M', 'Turnkey Project', 'KEC - Product Supply', 'KEC - Service Supply', 'Other'],
        listColumn: true,
        sortOrder: 28,
      }),
      f('service', 'Service line', 'select', {
        options: ['EPC', 'PMC', 'EPTP', 'O&M', 'Other'],
        listColumn: true,
        sortOrder: 30,
      }),
      f('value', 'Value (₹L)', 'currency', {
        required: true,
        align: 'right',
        listColumn: true,
        sortOrder: 40,
        min: 0,
      }),
      f('probability', 'Probability %', 'percent', {
        defaultValue: '0',
        align: 'right',
        listColumn: true,
        sortOrder: 50,
        min: 0,
        max: 100,
      }),
      f('stage', 'Stage', 'status', {
        options: ['Qualified', 'Proposal', 'Technical', 'Commercial', 'Negotiation', 'Won', 'Lost'],
        required: true,
        defaultValue: 'Qualified',
        align: 'right',
        listColumn: true,
        sortOrder: 60,
      }),
      f('owner', 'Owner / RM', 'text', { listColumn: true, sortOrder: 70 }),
      f('expectedClose', 'Expected close', 'date', { listColumn: true, sortOrder: 80 }),
      f('firstPaymentReceived', 'First payment received', 'boolean', { defaultValue: 'false', listColumn: true, sortOrder: 85 }),
      f('firstPaymentDate', 'First payment date', 'date', { listColumn: false, sortOrder: 86 }),
      f('firstPaymentAmount', 'First payment amount (₹L)', 'currency', { align: 'right', min: 0, listColumn: false, sortOrder: 87 }),
      f('assignedTeam', 'Assigned team', 'text', { listColumn: false, sortOrder: 90 }),
      f('departmentHead', 'Department head', 'text', { listColumn: false, sortOrder: 95 }),
      f('lossReason', 'Loss reason', 'text', { listColumn: false, sortOrder: 100 }),
      f('contractRef', 'Linked contract', 'text', { listColumn: false, sortOrder: 110 }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 3 — bids: tenders and quotations.
  // ---------------------------------------------------------------------
  {
    key: 'tenders',
    label: 'Tenders / RFPs',
    description:
      'Bid tracking: reference, client, notice and pre-bid dates, EMD, clarification log, submission and outcome.',
    permissionModule: 'tender',
    suite: 'shared',
    icon: 'file-text',
    refPrefix: 'TD',
    titleField: 'refNo',
    fields: [
      f('refNo', 'Ref no.', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('service', 'Service', 'select', {
        options: ['EPC', 'PMC', 'EPTP', 'O&M', 'Other'],
        listColumn: true,
        sortOrder: 30,
      }),
      f('value', 'Value (₹L)', 'currency', { align: 'right', listColumn: true, sortOrder: 40, min: 0 }),
      f('noticeDate', 'Notice date', 'date', { listColumn: true, sortOrder: 50 }),
      f('preBidMeeting', 'Pre-bid meeting', 'date', { listColumn: true, sortOrder: 60 }),
      f('clarifications', 'Clarification Q&A', 'table', {
        tableColumns: ['q', 'a', 'on'],
        listColumn: false,
        sortOrder: 70,
      }),
      f('emd', 'EMD / security (₹L)', 'currency', { align: 'right', listColumn: true, sortOrder: 80, min: 0 }),
      f('submissionDate', 'Submission date', 'date', { listColumn: true, sortOrder: 90 }),
      f('submissionStatus', 'Submission', 'select', {
        options: ['Not yet', 'Submitted', 'Withdrawn', 'Rejected'],
        defaultValue: 'Not yet',
        listColumn: true,
        sortOrder: 95,
      }),
      f('linkedDeal', 'Linked deal', 'text', { listColumn: false, sortOrder: 100 }),
      f('outcome', 'Outcome', 'select', {
        options: ['Open', 'Awarded', 'Lost', 'Cancelled'],
        defaultValue: 'Open',
        listColumn: true,
        align: 'right',
        sortOrder: 110,
      }),
    ],
  },
  {
    key: 'quotations',
    label: 'Quotations',
    description:
      'Offers against a deal or tender: revision control, line items, validity and the client response.',
    permissionModule: 'quotation',
    suite: 'shared',
    icon: 'receipt',
    refPrefix: 'QT',
    titleField: 'title',
    fields: [
      f('title', 'Quotation', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('against', 'Against (deal / tender ref)', 'text', {
        required: true,
        listColumn: true,
        sortOrder: 20,
      }),
      f('revision', 'Revision', 'select', {
        options: ['Rev A', 'Rev B', 'Rev C', 'Rev D'],
        defaultValue: 'Rev A',
        listColumn: true,
        sortOrder: 30,
      }),
      f('lineItems', 'Line items', 'table', {
        tableColumns: ['item', 'qty', 'rate', 'amount'],
        listColumn: false,
        sortOrder: 40,
      }),
      f('total', 'Total (₹L)', 'currency', { align: 'right', listColumn: true, sortOrder: 50, min: 0 }),
      f('submittedDate', 'Submitted', 'date', { listColumn: true, sortOrder: 60 }),
      f('validTill', 'Valid till', 'date', { listColumn: true, sortOrder: 70 }),
      f('response', 'Client response', 'status', {
        options: ['Under review', 'Accepted', 'Rejected', 'Withdrawn'],
        required: true,
        defaultValue: 'Under review',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 4 — execution: contracts, invoices, payments, recurring.
  // ---------------------------------------------------------------------
  {
    key: 'contracts',
    label: 'Contracts',
    description:
      'Signed scope against a client or deal: value, commercial terms, start and end, status.',
    permissionModule: 'contract',
    suite: 'shared',
    icon: 'scroll',
    refPrefix: 'CT',
    titleField: 'title',
    fields: [
      f('title', 'Contract', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('linkedDeal', 'Linked deal', 'text', { listColumn: true, sortOrder: 30 }),
      f('value', 'Value (₹L)', 'currency', { required: true, align: 'right', listColumn: true, sortOrder: 40, min: 0 }),
      f('terms', 'Commercial terms', 'textarea', { listColumn: false, sortOrder: 50 }),
      f('startDate', 'Start', 'date', { listColumn: true, sortOrder: 60 }),
      f('endDate', 'End', 'date', { listColumn: true, sortOrder: 70 }),
      f('linkedQuotation', 'Linked quotation', 'text', { listColumn: false, sortOrder: 80 }),
      f('status', 'Status', 'status', {
        options: ['Draft', 'Signed', 'In execution', 'Closed', 'Disputed'],
        required: true,
        defaultValue: 'Draft',
        align: 'right',
        listColumn: true,
        sortOrder: 90,
      }),
    ],
  },
  {
    key: 'invoices',
    label: 'Invoices',
    description:
      'Billing against a contract or deal: line items, due date, status and linked payments.',
    permissionModule: 'invoice',
    suite: 'shared',
    icon: 'file',
    refPrefix: 'INV',
    titleField: 'title',
    fields: [
      f('title', 'Invoice', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('against', 'Against (contract / deal ref)', 'text', { required: true, listColumn: true, sortOrder: 20 }),
      f('client', 'Client', 'select', {
        listColumn: true,
        sortOrder: 30,
        optionsFrom: 'clients',
      }),
      f('lineItems', 'Line items', 'table', {
        tableColumns: ['item', 'qty', 'rate', 'amount'],
        listColumn: false,
        sortOrder: 40,
      }),
      f('amount', 'Amount (₹L)', 'currency', { align: 'right', listColumn: true, sortOrder: 50, min: 0 }),
      f('dueDate', 'Due date', 'date', { listColumn: true, sortOrder: 60 }),
      f('paid', 'Paid (₹L)', 'currency', { defaultValue: '0', align: 'right', listColumn: true, sortOrder: 65, min: 0 }),
      f('recurringPlan', 'Recurring plan', 'text', { listColumn: false, sortOrder: 70 }),
      f('status', 'Status', 'status', {
        options: ['Draft', 'Sent', 'Paid', 'Partial', 'Overdue', 'Disputed'],
        required: true,
        defaultValue: 'Draft',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
    ],
  },
  {
    key: 'payments',
    label: 'Payments',
    description:
      'Collection against an invoice: amount, date, method, reference and verification.',
    permissionModule: 'payment',
    suite: 'shared',
    icon: 'download',
    refPrefix: 'PYM',
    titleField: 'invoiceRef',
    fields: [
      f('invoiceRef', 'Against invoice', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('amount', 'Amount (₹L)', 'currency', { required: true, align: 'right', listColumn: true, sortOrder: 30, min: 0 }),
      f('date', 'Date', 'date', { required: true, listColumn: true, sortOrder: 40 }),
      f('method', 'Method', 'select', {
        options: ['NEFT', 'RTGS', 'Cheque', 'Cash', 'Other'],
        defaultValue: 'NEFT',
        listColumn: true,
        sortOrder: 50,
      }),
      f('reference', 'Reference no.', 'text', { listColumn: true, sortOrder: 60 }),
      f('status', 'Verification', 'status', {
        options: ['Unverified', 'Verified'],
        required: true,
        defaultValue: 'Unverified',
        align: 'right',
        listColumn: true,
        sortOrder: 70,
      }),
    ],
  },
  {
    key: 'recurring',
    label: 'Recurring',
    description:
      'Repeating invoice plans: amount, frequency, start and stop. Generated invoices keep the plan link.',
    permissionModule: 'recurring',
    suite: 'shared',
    icon: 'repeat',
    refPrefix: 'REC',
    titleField: 'title',
    fields: [
      f('title', 'Plan', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('amount', 'Amount (₹L)', 'currency', { required: true, align: 'right', listColumn: true, sortOrder: 30, min: 0 }),
      f('frequency', 'Frequency', 'select', {
        options: ['Monthly', 'Quarterly'],
        defaultValue: 'Monthly',
        listColumn: true,
        sortOrder: 40,
      }),
      f('start', 'Start', 'date', { required: true, listColumn: true, sortOrder: 50 }),
      f('stop', 'Stop', 'date', { listColumn: true, sortOrder: 60 }),
      f('nextRun', 'Next run', 'date', { listColumn: true, sortOrder: 70 }),
      f('lastInvoice', 'Last generated invoice', 'text', { listColumn: false, sortOrder: 80 }),
      f('status', 'Status', 'status', {
        options: ['Active', 'Paused', 'Stopped'],
        required: true,
        defaultValue: 'Active',
        align: 'right',
        listColumn: true,
        sortOrder: 90,
      }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 5 — workspace: notes, calendar, campaigns.
  // ---------------------------------------------------------------------
  {
    key: 'notes',
    label: 'Notes',
    description:
      'Memos on any entity: lead, deal, client or contract. Author and a follow-up flag.',
    permissionModule: 'note',
    suite: 'shared',
    icon: 'sticky-note',
    refPrefix: 'NT',
    titleField: 'body',
    fields: [
      f('body', 'Note', 'textarea', { required: true, listColumn: true, sortOrder: 10 }),
      f('parentType', 'On', 'select', {
        options: ['lead', 'deal', 'client', 'contract'],
        required: true,
        listColumn: true,
        sortOrder: 20,
      }),
      f('parentRef', 'Linked record', 'text', { required: true, listColumn: true, sortOrder: 30 }),
      f('author', 'Author', 'text', { listColumn: true, sortOrder: 40 }),
      f('followUp', 'Follow-up', 'boolean', { listColumn: true, sortOrder: 50 }),
      f('status', 'Status', 'status', {
        options: ['Open', 'Closed'],
        required: true,
        defaultValue: 'Open',
        align: 'right',
        listColumn: true,
        sortOrder: 60,
      }),
    ],
  },
  {
    key: 'calendar',
    label: 'Calendar',
    description:
      'Events on any entity: meetings, bid due dates and follow-ups. Owner and linked record.',
    permissionModule: 'calendar',
    suite: 'shared',
    icon: 'calendar',
    refPrefix: 'EV',
    titleField: 'title',
    fields: [
      f('title', 'Event', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('kind', 'Kind', 'select', {
        options: ['Meeting', 'Bid due date', 'Follow-up', 'Other'],
        defaultValue: 'Meeting',
        listColumn: true,
        sortOrder: 20,
      }),
      f('date', 'Date', 'date', { required: true, listColumn: true, sortOrder: 30 }),
      f('owner', 'Owner', 'text', { listColumn: true, sortOrder: 40 }),
      f('linkedRecord', 'Linked record', 'text', { listColumn: true, sortOrder: 50 }),
      f('notes', 'Notes', 'textarea', { listColumn: false, sortOrder: 60 }),
      f('status', 'Status', 'status', {
        options: ['Scheduled', 'Done', 'Cancelled'],
        required: true,
        defaultValue: 'Scheduled',
        align: 'right',
        listColumn: true,
        sortOrder: 70,
      }),
    ],
  },
  {
    key: 'campaigns',
    label: 'Campaigns',
    description:
      'Outbound acquisition: channel, cost, period, leads and deals produced. ROI is closed value over cost.',
    permissionModule: 'campaign',
    suite: 'shared',
    icon: 'megaphone',
    refPrefix: 'CMP',
    titleField: 'name',
    fields: [
      f('name', 'Campaign', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('channel', 'Channel', 'select', {
        options: ['Expo', 'Mailing', 'Portal', 'Association', 'Other'],
        defaultValue: 'Portal',
        listColumn: true,
        sortOrder: 20,
      }),
      f('cost', 'Cost (₹L)', 'currency', { required: true, align: 'right', listColumn: true, sortOrder: 30, min: 0 }),
      f('period', 'Period', 'text', { listColumn: true, sortOrder: 40 }),
      f('leadsGenerated', 'Leads generated', 'number', { align: 'right', listColumn: true, sortOrder: 50, min: 0 }),
      f('dealsClosed', 'Deals closed', 'number', { align: 'right', listColumn: true, sortOrder: 60, min: 0 }),
      f('closedValue', 'Closed value (₹L)', 'currency', { align: 'right', listColumn: true, sortOrder: 70, min: 0 }),
      f('status', 'Status', 'status', {
        options: ['Planned', 'Running', 'Completed'],
        required: true,
        defaultValue: 'Planned',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 8 — projects: end-to-end project tracking.
  // ---------------------------------------------------------------------

  {
    key: 'projects',
    label: 'Projects',
    description:
      'End-to-end project register: client, service line, location, budget, manager, timeline and progress. The project hub.',
    permissionModule: 'project',
    suite: 'shared',
    icon: 'building',
    refPrefix: 'PRJ',
    titleField: 'name',
    fields: [
      f('name', 'Project name', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('serviceLine', 'Service line', 'select', {
        options: ['EPC', 'PMC', 'EPTP', 'O&M', 'Other'],
        listColumn: true,
        sortOrder: 30,
      }),
      f('location', 'Location', 'text', { listColumn: true, sortOrder: 35 }),
      f('city', 'City', 'text', { listColumn: true, sortOrder: 36 }),
      f('state', 'State', 'text', { listColumn: true, sortOrder: 37 }),
      f('contractRef', 'Contract / WO ref', 'text', { listColumn: true, sortOrder: 40 }),
      f('contractValue', 'Contract value (₹L)', 'currency', { align: 'right', min: 0, listColumn: true, sortOrder: 50 }),
      f('startDate', 'Start date', 'date', { listColumn: true, sortOrder: 60 }),
      f('endDate', 'End date', 'date', { listColumn: true, sortOrder: 70 }),
      f('manager', 'Project manager', 'text', { listColumn: true, sortOrder: 80 }),
      f('progress', 'Progress %', 'percent', { align: 'right', min: 0, max: 100, listColumn: true, sortOrder: 90 }),
      f('status', 'Status', 'status', {
        options: ['Not started', 'In progress', 'On hold', 'Completed', 'Closed'],
        required: true,
        defaultValue: 'Not started',
        align: 'right',
        listColumn: true,
        sortOrder: 100,
      }),
      f('notes', 'Notes', 'textarea', { listColumn: false, sortOrder: 110 }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 9 — employees: full employee master.
  // ---------------------------------------------------------------------
  {
    key: 'employees',
    label: 'Employees',
    description:
      'Full employee master: personal details, designation, department, compensation, reporting line and employment status.',
    permissionModule: 'employee',
    suite: 'shared',
    icon: 'user',
    refPrefix: 'EMP',
    titleField: 'name',
    fields: [
      f('name', 'Full name', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('employeeId', 'Employee ID', 'text', { listColumn: true, sortOrder: 12 }),
      f('email', 'Email', 'text', { required: true, listColumn: true, sortOrder: 15 }),
      f('phone', 'Phone', 'text', { listColumn: true, sortOrder: 20 }),
      f('designation', 'Designation', 'text', { listColumn: true, sortOrder: 30 }),
      f('department', 'Department', 'select', {
        options: ['Sales', 'Projects', 'Procurement', 'Finance', 'HR', 'Operations', 'Quality', 'Compliance', 'Other'],
        listColumn: true,
        sortOrder: 40,
      }),
      f('role', 'Role', 'select', {
        options: ['Sales engineer', 'Account manager', 'Bid manager', 'Finance', 'Relationship manager', 'Project manager', 'HR', 'Other'],
        listColumn: true,
        sortOrder: 50,
      }),
      f('territory', 'Territory / region', 'text', { listColumn: true, sortOrder: 60 }),
      f('joiningDate', 'Joining date', 'date', { listColumn: true, sortOrder: 70 }),
      f('salary', 'Salary (₹L/yr)', 'currency', { align: 'right', min: 0, listColumn: false, sortOrder: 80 }),
      f('reportingTo', 'Reporting to', 'text', { listColumn: true, sortOrder: 90 }),
      f('address', 'Address', 'textarea', { listColumn: false, sortOrder: 100 }),
      f('emergencyContact', 'Emergency contact', 'text', { listColumn: false, sortOrder: 110 }),
      f('pan', 'PAN', 'text', { listColumn: false, sortOrder: 120 }),
      f('uan', 'UAN (PF)', 'text', { listColumn: false, sortOrder: 130 }),
      f('status', 'Status', 'status', {
        options: ['Active', 'On leave', 'Notice period', 'Left'],
        required: true,
        defaultValue: 'Active',
        align: 'right',
        listColumn: true,
        sortOrder: 140,
      }),
    ],
  },
  {
    key: 'contacts',
    label: 'Contacts',
    description:
      'Decision-makers and influencers at a client company: designation, department, email, phone, influence level. Linked to a client.',
    permissionModule: 'contact',
    suite: 'shared',
    icon: 'user',
    refPrefix: 'CON',
    titleField: 'name',
    fields: [
      f('name', 'Contact', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('designation', 'Designation', 'text', { listColumn: true, sortOrder: 30 }),
      f('department', 'Department', 'text', { listColumn: true, sortOrder: 40 }),
      f('email', 'Email', 'text', { listColumn: true, sortOrder: 50 }),
      f('phone', 'Phone', 'text', { listColumn: true, sortOrder: 60 }),
      f('decisionMaker', 'Decision maker', 'select', {
        options: ['Yes', 'No'],
        defaultValue: 'No',
        align: 'right',
        listColumn: true,
        sortOrder: 70,
      }),
      f('influence', 'Influence', 'select', {
        options: ['High', 'Medium', 'Low'],
        defaultValue: 'Medium',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
      f('notes', 'Notes', 'textarea', { listColumn: false, sortOrder: 90 }),
      f('status', 'Status', 'status', {
        options: ['Active', 'Inactive'],
        required: true,
        defaultValue: 'Active',
        align: 'right',
        listColumn: true,
        sortOrder: 100,
      }),
    ],
  },

  {
    key: 'proposals',
    label: 'Proposals',
    description:
      'Technical and commercial proposals: scope, approach, team, value, validity and client response. Precedes quotations.',
    permissionModule: 'proposal',
    suite: 'shared',
    icon: 'file-text',
    refPrefix: 'PRP',
    titleField: 'title',
    fields: [
      f('title', 'Proposal', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('linkedDeal', 'Linked deal', 'text', { listColumn: true, sortOrder: 30 }),
      f('scope', 'Scope summary', 'textarea', { listColumn: false, sortOrder: 40 }),
      f('approach', 'Approach / methodology', 'textarea', { listColumn: false, sortOrder: 50 }),
      f('team', 'Proposed team', 'text', { listColumn: false, sortOrder: 60 }),
      f('value', 'Value (₹L)', 'currency', { align: 'right', min: 0, listColumn: true, sortOrder: 70 }),
      f('submittedOn', 'Submitted on', 'date', { listColumn: true, sortOrder: 80 }),
      f('validityDays', 'Validity (days)', 'number', { align: 'right', min: 0, listColumn: false, sortOrder: 90 }),
      f('clientResponse', 'Client response', 'text', { listColumn: false, sortOrder: 100 }),
      f('status', 'Status', 'status', {
        options: ['Draft', 'Sent', 'Under review', 'Accepted', 'Rejected', 'Withdrawn'],
        required: true,
        defaultValue: 'Draft',
        align: 'right',
        listColumn: true,
        sortOrder: 110,
      }),
    ],
  },

  {
    key: 'complaints',
    label: 'Complaints',
    description:
      'Client service requests and complaints post-handover: severity, owner, SLA deadline and closure evidence.',
    permissionModule: 'complaint',
    suite: 'shared',
    icon: 'alert-triangle',
    refPrefix: 'CMP',
    titleField: 'subject',
    fields: [
      f('subject', 'Subject', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('severity', 'Severity', 'select', {
        options: ['Low', 'Medium', 'High', 'Critical'],
        defaultValue: 'Medium',
        align: 'right',
        listColumn: true,
        sortOrder: 30,
      }),
      f('owner', 'Owner', 'text', { listColumn: true, sortOrder: 40 }),
      f('slaDeadline', 'SLA deadline', 'date', { listColumn: true, sortOrder: 50 }),
      f('description', 'Description', 'textarea', { listColumn: false, sortOrder: 60 }),
      f('resolution', 'Resolution', 'textarea', { listColumn: false, sortOrder: 70 }),
      f('resolvedOn', 'Resolved on', 'date', { listColumn: false, sortOrder: 80 }),
      f('status', 'Status', 'status', {
        options: ['Open', 'In progress', 'Resolved', 'Closed'],
        required: true,
        defaultValue: 'Open',
        align: 'right',
        listColumn: true,
        sortOrder: 90,
      }),
    ],
  },

  {
    key: 'slas',
    label: 'SLAs',
    description:
      'Service-level agreements per client: response time, uptime target, penalty bands and the breach log.',
    permissionModule: 'sla',
    suite: 'shared',
    icon: 'shield',
    refPrefix: 'SLA',
    titleField: 'title',
    fields: [
      f('title', 'SLA name', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('responseTime', 'Response time (hrs)', 'number', { align: 'right', min: 0, listColumn: true, sortOrder: 30 }),
      f('uptimeTarget', 'Uptime target %', 'percent', { align: 'right', min: 0, max: 100, listColumn: true, sortOrder: 40 }),
      f('penaltyBand', 'Penalty band', 'text', { listColumn: false, sortOrder: 50 }),
      f('startDate', 'Start', 'date', { listColumn: true, sortOrder: 60 }),
      f('endDate', 'End', 'date', { listColumn: true, sortOrder: 70 }),
      f('breachLog', 'Breach log', 'textarea', { listColumn: false, sortOrder: 80 }),
      f('status', 'Status', 'status', {
        options: ['Active', 'Expired', 'Under review'],
        required: true,
        defaultValue: 'Active',
        align: 'right',
        listColumn: true,
        sortOrder: 90,
      }),
    ],
  },

  {
    key: 'account_plans',
    label: 'Account plans',
    description:
      'Annual or rolling plan per client: growth target, service mix, cross-sell opportunities and review date.',
    permissionModule: 'accountplan',
    suite: 'shared',
    icon: 'clipboard',
    refPrefix: 'AP',
    titleField: 'title',
    fields: [
      f('title', 'Plan', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('owner', 'Plan owner', 'text', { listColumn: true, sortOrder: 30 }),
      f('period', 'Period', 'text', { listColumn: true, sortOrder: 40 }),
      f('growthTarget', 'Growth target (₹L)', 'currency', { align: 'right', min: 0, listColumn: true, sortOrder: 50 }),
      f('serviceMix', 'Service mix expansion', 'textarea', { listColumn: false, sortOrder: 60 }),
      f('crossSell', 'Cross-sell opportunities', 'textarea', { listColumn: false, sortOrder: 70 }),
      f('reviewDate', 'Next review', 'date', { listColumn: true, sortOrder: 80 }),
      f('status', 'Status', 'status', {
        options: ['Draft', 'Active', 'Completed'],
        required: true,
        defaultValue: 'Draft',
        align: 'right',
        listColumn: true,
        sortOrder: 90,
      }),
    ],
  },

  {
    key: 'communications',
    label: 'Communications',
    description:
      'Every touchpoint with a client or prospect: email, call, meeting, site visit, bid due date. The true history the CEO reads.',
    permissionModule: 'communication',
    suite: 'shared',
    icon: 'message',
    refPrefix: 'COM',
    titleField: 'subject',
    fields: [
      f('subject', 'Subject', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('type', 'Type', 'select', {
        options: ['Email', 'Call', 'Meeting', 'Site visit', 'Bid due', 'Follow-up', 'Presentation', 'Other'],
        defaultValue: 'Meeting',
        listColumn: true,
        sortOrder: 30,
      }),
      f('date', 'Date', 'date', { required: true, listColumn: true, sortOrder: 40 }),
      f('owner', 'Owner', 'text', { listColumn: true, sortOrder: 50 }),
      f('linkedRef', 'Linked record', 'text', { listColumn: true, sortOrder: 60 }),
      f('notes', 'Notes / summary', 'textarea', { listColumn: false, sortOrder: 70 }),
      f('status', 'Status', 'status', {
        options: ['Scheduled', 'Completed', 'Cancelled'],
        required: true,
        defaultValue: 'Scheduled',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
    ],
  },

  {
    key: 'renewals',
    label: 'Renewals',
    description:
      'Contract renewal pipeline: expiry date, renewal probability, uplift value, retention risk and outcome.',
    permissionModule: 'renewal',
    suite: 'shared',
    icon: 'repeat',
    refPrefix: 'REN',
    titleField: 'title',
    fields: [
      f('title', 'Renewal', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('contractRef', 'Linked contract', 'text', { listColumn: true, sortOrder: 30 }),
      f('expiryDate', 'Contract expiry', 'date', { required: true, listColumn: true, sortOrder: 40 }),
      f('probability', 'Renewal probability %', 'percent', { align: 'right', min: 0, max: 100, listColumn: true, sortOrder: 50 }),
      f('upliftValue', 'Uplift value (₹L)', 'currency', { align: 'right', min: 0, listColumn: true, sortOrder: 60 }),
      f('retentionRisk', 'Retention risk', 'select', {
        options: ['Low', 'Medium', 'High'],
        defaultValue: 'Medium',
        align: 'right',
        listColumn: true,
        sortOrder: 70,
      }),
      f('outcome', 'Outcome', 'select', {
        options: ['Open', 'Renewed', 'Lost', 'Under negotiation'],
        defaultValue: 'Open',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
      f('notes', 'Notes', 'textarea', { listColumn: false, sortOrder: 90 }),
      f('status', 'Status', 'status', {
        options: ['Open', 'In progress', 'Closed'],
        required: true,
        defaultValue: 'Open',
        align: 'right',
        listColumn: true,
        sortOrder: 100,
      }),
    ],
  },

  {
    key: 'competitors',
    label: 'Competitors',
    description:
      'Competitor tracking: sector, last bid against us, win/loss record and notes for strategy.',
    permissionModule: 'competitor',
    suite: 'shared',
    icon: 'users',
    refPrefix: 'COM',
    titleField: 'name',
    fields: [
      f('name', 'Competitor', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('sector', 'Sector', 'select', {
        options: ['Power', 'Infrastructure', 'Oil & Gas', 'Mining', 'Renewables', 'Municipal', 'Defence', 'Other'],
        defaultValue: 'Other',
        listColumn: true,
        sortOrder: 20,
      }),
      f('lastBidAgainstUs', 'Last bid against us', 'text', { listColumn: true, sortOrder: 30 }),
      f('winLoss', 'Win / Loss vs them', 'select', {
        options: ['Won', 'Lost', 'Pending', 'Tied'],
        defaultValue: 'Pending',
        listColumn: true,
        sortOrder: 40,
      }),
      f('bidsAgainst', 'Bids faced', 'number', { align: 'right', min: 0, listColumn: true, sortOrder: 50 }),
      f('winsAgainst', 'Wins against them', 'number', { align: 'right', min: 0, listColumn: true, sortOrder: 60 }),
      f('notes', 'Notes / strengths', 'textarea', { listColumn: false, sortOrder: 70 }),
      f('status', 'Status', 'status', {
        options: ['Active', 'Monitored', 'Inactive'],
        required: true,
        defaultValue: 'Active',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
    ],
  },
  {
    key: 'contacts',
    label: 'Contacts',
    description:
      'Decision-makers and influencers at a client company: designation, department, email, phone, influence level. Linked to a client.',
    permissionModule: 'contact',
    suite: 'shared',
    icon: 'user',
    refPrefix: 'CON',
    titleField: 'name',
    fields: [
      f('name', 'Contact', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('designation', 'Designation', 'text', { listColumn: true, sortOrder: 30 }),
      f('department', 'Department', 'text', { listColumn: true, sortOrder: 40 }),
      f('email', 'Email', 'text', { listColumn: true, sortOrder: 50 }),
      f('phone', 'Phone', 'text', { listColumn: true, sortOrder: 60 }),
      f('decisionMaker', 'Decision maker', 'select', {
        options: ['Yes', 'No'],
        defaultValue: 'No',
        align: 'right',
        listColumn: true,
        sortOrder: 70,
      }),
      f('influence', 'Influence', 'select', {
        options: ['High', 'Medium', 'Low'],
        defaultValue: 'Medium',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
      f('notes', 'Notes', 'textarea', { listColumn: false, sortOrder: 90 }),
      f('status', 'Status', 'status', {
        options: ['Active', 'Inactive'],
        required: true,
        defaultValue: 'Active',
        align: 'right',
        listColumn: true,
        sortOrder: 100,
      }),
    ],
  },

  {
    key: 'proposals',
    label: 'Proposals',
    description:
      'Technical and commercial proposals: scope, approach, team, value, validity and client response. Precedes quotations.',
    permissionModule: 'proposal',
    suite: 'shared',
    icon: 'file-text',
    refPrefix: 'PRP',
    titleField: 'title',
    fields: [
      f('title', 'Proposal', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('linkedDeal', 'Linked deal', 'text', { listColumn: true, sortOrder: 30 }),
      f('scope', 'Scope summary', 'textarea', { listColumn: false, sortOrder: 40 }),
      f('approach', 'Approach / methodology', 'textarea', { listColumn: false, sortOrder: 50 }),
      f('team', 'Proposed team', 'text', { listColumn: false, sortOrder: 60 }),
      f('value', 'Value (₹L)', 'currency', { align: 'right', listColumn: true, sortOrder: 70, min: 0 }),
      f('submittedOn', 'Submitted on', 'date', { listColumn: true, sortOrder: 80 }),
      f('validityDays', 'Validity (days)', 'number', { align: 'right', min: 0, listColumn: false, sortOrder: 90 }),
      f('clientResponse', 'Client response', 'text', { listColumn: false, sortOrder: 100 }),
      f('status', 'Status', 'status', {
        options: ['Draft', 'Sent', 'Under review', 'Accepted', 'Rejected', 'Withdrawn'],
        required: true,
        defaultValue: 'Draft',
        align: 'right',
        listColumn: true,
        sortOrder: 110,
      }),
    ],
  },

  {
    key: 'complaints',
    label: 'Complaints',
    description:
      'Client service requests and complaints post-handover: severity, owner, SLA deadline and closure evidence.',
    permissionModule: 'complaint',
    suite: 'shared',
    icon: 'alert-triangle',
    refPrefix: 'CMP',
    titleField: 'subject',
    fields: [
      f('subject', 'Subject', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('severity', 'Severity', 'select', {
        options: ['Low', 'Medium', 'High', 'Critical'],
        defaultValue: 'Medium',
        align: 'right',
        listColumn: true,
        sortOrder: 30,
      }),
      f('owner', 'Owner', 'text', { listColumn: true, sortOrder: 40 }),
      f('slaDeadline', 'SLA deadline', 'date', { listColumn: true, sortOrder: 50 }),
      f('description', 'Description', 'textarea', { listColumn: false, sortOrder: 60 }),
      f('resolution', 'Resolution', 'textarea', { listColumn: false, sortOrder: 70 }),
      f('resolvedOn', 'Resolved on', 'date', { listColumn: false, sortOrder: 80 }),
      f('status', 'Status', 'status', {
        options: ['Open', 'In progress', 'Resolved', 'Closed'],
        required: true,
        defaultValue: 'Open',
        align: 'right',
        listColumn: true,
        sortOrder: 90,
      }),
    ],
  },

  {
    key: 'slas',
    label: 'SLAs',
    description:
      'Service-level agreements per client: response time, uptime target, penalty bands and the breach log.',
    permissionModule: 'sla',
    suite: 'shared',
    icon: 'shield',
    refPrefix: 'SLA',
    titleField: 'title',
    fields: [
      f('title', 'SLA name', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('responseTime', 'Response time (hrs)', 'number', { align: 'right', min: 0, listColumn: true, sortOrder: 30 }),
      f('uptimeTarget', 'Uptime target %', 'percent', { align: 'right', min: 0, max: 100, listColumn: true, sortOrder: 40 }),
      f('penaltyBand', 'Penalty band', 'text', { listColumn: false, sortOrder: 50 }),
      f('startDate', 'Start', 'date', { listColumn: true, sortOrder: 60 }),
      f('endDate', 'End', 'date', { listColumn: true, sortOrder: 70 }),
      f('breachLog', 'Breach log', 'textarea', { listColumn: false, sortOrder: 80 }),
      f('status', 'Status', 'status', {
        options: ['Active', 'Expired', 'Under review'],
        required: true,
        defaultValue: 'Active',
        align: 'right',
        listColumn: true,
        sortOrder: 90,
      }),
    ],
  },

  {
    key: 'account_plans',
    label: 'Account plans',
    description:
      'Annual or rolling plan per client: growth target, service mix, cross-sell opportunities and review date.',
    permissionModule: 'accountplan',
    suite: 'shared',
    icon: 'clipboard',
    refPrefix: 'AP',
    titleField: 'title',
    fields: [
      f('title', 'Plan', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('owner', 'Plan owner', 'text', { listColumn: true, sortOrder: 30 }),
      f('period', 'Period', 'text', { listColumn: true, sortOrder: 40 }),
      f('growthTarget', 'Growth target (₹L)', 'currency', { align: 'right', min: 0, listColumn: true, sortOrder: 50 }),
      f('serviceMix', 'Service mix expansion', 'textarea', { listColumn: false, sortOrder: 60 }),
      f('crossSell', 'Cross-sell opportunities', 'textarea', { listColumn: false, sortOrder: 70 }),
      f('reviewDate', 'Next review', 'date', { listColumn: true, sortOrder: 80 }),
      f('status', 'Status', 'status', {
        options: ['Draft', 'Active', 'Completed'],
        required: true,
        defaultValue: 'Draft',
        align: 'right',
        listColumn: true,
        sortOrder: 90,
      }),
    ],
  },

  {
    key: 'communications',
    label: 'Communications',
    description:
      'Every touchpoint with a client or prospect: email, call, meeting, site visit, bid due date. The true history the CEO reads.',
    permissionModule: 'communication',
    suite: 'shared',
    icon: 'message',
    refPrefix: 'COM',
    titleField: 'subject',
    fields: [
      f('subject', 'Subject', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('type', 'Type', 'select', {
        options: ['Email', 'Call', 'Meeting', 'Site visit', 'Bid due', 'Follow-up', 'Presentation', 'Other'],
        defaultValue: 'Meeting',
        listColumn: true,
        sortOrder: 30,
      }),
      f('date', 'Date', 'date', { required: true, listColumn: true, sortOrder: 40 }),
      f('owner', 'Owner', 'text', { listColumn: true, sortOrder: 50 }),
      f('linkedRef', 'Linked record', 'text', { listColumn: true, sortOrder: 60 }),
      f('notes', 'Notes / summary', 'textarea', { listColumn: false, sortOrder: 70 }),
      f('status', 'Status', 'status', {
        options: ['Scheduled', 'Completed', 'Cancelled'],
        required: true,
        defaultValue: 'Scheduled',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
    ],
  },

  {
    key: 'renewals',
    label: 'Renewals',
    description:
      'Contract renewal pipeline: expiry date, renewal probability, uplift value, retention risk and outcome.',
    permissionModule: 'renewal',
    suite: 'shared',
    icon: 'repeat',
    refPrefix: 'REN',
    titleField: 'title',
    fields: [
      f('title', 'Renewal', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('contractRef', 'Linked contract', 'text', { listColumn: true, sortOrder: 30 }),
      f('expiryDate', 'Contract expiry', 'date', { required: true, listColumn: true, sortOrder: 40 }),
      f('probability', 'Renewal probability %', 'percent', { align: 'right', min: 0, max: 100, listColumn: true, sortOrder: 50 }),
      f('upliftValue', 'Uplift value (₹L)', 'currency', { align: 'right', min: 0, listColumn: true, sortOrder: 60 }),
      f('retentionRisk', 'Retention risk', 'select', {
        options: ['Low', 'Medium', 'High'],
        defaultValue: 'Medium',
        align: 'right',
        listColumn: true,
        sortOrder: 70,
      }),
      f('outcome', 'Outcome', 'select', {
        options: ['Open', 'Renewed', 'Lost', 'Under negotiation'],
        defaultValue: 'Open',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
      f('notes', 'Notes', 'textarea', { listColumn: false, sortOrder: 90 }),
      f('status', 'Status', 'status', {
        options: ['Open', 'In progress', 'Closed'],
        required: true,
        defaultValue: 'Open',
        align: 'right',
        listColumn: true,
        sortOrder: 100,
      }),
    ],
  },

  {
    key: 'competitors',
    label: 'Competitors',
    description:
      'Competitor tracking: sector, last bid against us, win/loss record and notes for strategy.',
    permissionModule: 'competitor',
    suite: 'shared',
    icon: 'users',
    refPrefix: 'COM',
    titleField: 'name',
    fields: [
      f('name', 'Competitor', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('sector', 'Sector', 'select', {
        options: ['Power', 'Infrastructure', 'Oil & Gas', 'Mining', 'Renewables', 'Municipal', 'Defence', 'Other'],
        defaultValue: 'Other',
        listColumn: true,
        sortOrder: 20,
      }),
      f('lastBidAgainstUs', 'Last bid against us', 'text', { listColumn: true, sortOrder: 30 }),
      f('winLoss', 'Win / Loss vs them', 'select', {
        options: ['Won', 'Lost', 'Pending', 'Tied'],
        defaultValue: 'Pending',
        listColumn: true,
        sortOrder: 40,
      }),
      f('bidsAgainst', 'Bids faced', 'number', { align: 'right', min: 0, listColumn: true, sortOrder: 50 }),
      f('winsAgainst', 'Wins against them', 'number', { align: 'right', min: 0, listColumn: true, sortOrder: 60 }),
      f('notes', 'Notes / strengths', 'textarea', { listColumn: false, sortOrder: 70 }),
      f('status', 'Status', 'status', {
        options: ['Active', 'Monitored', 'Inactive'],
        required: true,
        defaultValue: 'Active',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 10 — payment milestones: milestone-wise payment schedule.
  // ---------------------------------------------------------------------
  {
    key: 'payment_milestones',
    label: 'Payment milestones',
    description:
      'Milestone-wise payment schedule linked to a deal or contract: due date, amount, collection status and reminders.',
    permissionModule: 'payment',
    suite: 'shared',
    icon: 'calendar-check',
    refPrefix: 'PM',
    titleField: 'title',
    fields: [
      f('title', 'Milestone', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('linkedDeal', 'Linked deal / project', 'text', { listColumn: true, sortOrder: 25 }),
      f('amount', 'Amount (₹L)', 'currency', { required: true, align: 'right', min: 0, listColumn: true, sortOrder: 30 }),
      f('dueDate', 'Due date', 'date', { required: true, listColumn: true, sortOrder: 40 }),
      f('status', 'Status', 'status', {
        options: ['Pending', 'Due Soon', 'Overdue', 'Partially Received', 'Received'],
        required: true,
        defaultValue: 'Pending',
        align: 'right',
        listColumn: true,
        sortOrder: 50,
      }),
      f('receivedDate', 'Received date', 'date', { listColumn: true, sortOrder: 60 }),
      f('receivedAmount', 'Received amount (₹L)', 'currency', { align: 'right', min: 0, listColumn: true, sortOrder: 70 }),
      f('reminderSent', 'Reminder sent to client', 'boolean', { defaultValue: 'false', listColumn: true, sortOrder: 80 }),
      f('lastReminderDate', 'Last reminder date', 'date', { listColumn: false, sortOrder: 90 }),
      f('notes', 'Notes', 'textarea', { listColumn: false, sortOrder: 100 }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 11 — project documents: document management for deals/projects.
  // ---------------------------------------------------------------------
  {
    key: 'project_documents',
    label: 'Project documents',
    description:
      'All project-related documents after Deal Won: agreements, client docs, invoices, technical docs, communications, reports.',
    permissionModule: 'project',
    suite: 'shared',
    icon: 'folder',
    refPrefix: 'DOC',
    titleField: 'title',
    fields: [
      f('title', 'Document', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('client', 'Client', 'select', {
        required: true,
        listColumn: true,
        sortOrder: 20,
        optionsFrom: 'clients',
      }),
      f('linkedDeal', 'Linked deal / project', 'text', { listColumn: true, sortOrder: 25 }),
      f('category', 'Category', 'select', {
        options: ['Agreement', 'PAN / AADHAR', "Director's Docs", 'Invoice', 'Technical Document', 'Client Communication', 'Project Report', 'Other'],
        required: true,
        listColumn: true,
        sortOrder: 30,
      }),
      f('file', 'File', 'file', { required: true, listColumn: true, sortOrder: 35 }),
      f('mandatory', 'Mandatory document', 'boolean', { defaultValue: 'true', listColumn: true, sortOrder: 40 }),
      f('uploaded', 'Uploaded', 'boolean', { defaultValue: 'false', listColumn: true, sortOrder: 45 }),
      f('reminderSent', 'Reminder sent to client', 'boolean', { defaultValue: 'false', listColumn: true, sortOrder: 50 }),
      f('lastReminderDate', 'Last reminder date', 'date', { listColumn: false, sortOrder: 60 }),
      f('uploadedBy', 'Uploaded by', 'text', { listColumn: true, sortOrder: 70 }),
      f('status', 'Status', 'status', {
        options: ['Pending', 'Uploaded', 'Reminder Sent'],
        required: true,
        defaultValue: 'Pending',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 12 — deletion requests: audit control for record deletion.
  // ---------------------------------------------------------------------
  {
    key: 'deletion_requests',
    label: 'Deletion requests',
    description:
      'Tracks deletion requests on any record. Requires Super Admin approval. Maintains full audit trail.',
    permissionModule: 'admin',
    suite: 'shared',
    icon: 'shield',
    refPrefix: 'DEL',
    titleField: 'entityRef',
    fields: [
      f('entityType', 'Entity type', 'select', {
        required: true,
        options: ['Lead', 'Deal', 'Client', 'Project', 'Invoice', 'Payment', 'Document', 'Communication', 'Note', 'Contract'],
        listColumn: true,
        sortOrder: 10,
      }),
      f('entityRef', 'Record ref / name', 'text', { required: true, listColumn: true, sortOrder: 20 }),
      f('entityId', 'Record id', 'text', { required: true, listColumn: false, sortOrder: 25 }),
      f('reason', 'Deletion reason', 'textarea', { required: true, listColumn: false, sortOrder: 30 }),
      f('requestedBy', 'Requested by', 'text', { required: true, listColumn: true, sortOrder: 40 }),
      f('requestedAt', 'Requested at', 'date', { required: true, listColumn: true, sortOrder: 50 }),
      f('approvedBy', 'Approved by', 'text', { listColumn: true, sortOrder: 60 }),
      f('approvedAt', 'Approved at', 'date', { listColumn: true, sortOrder: 70 }),
      f('status', 'Status', 'status', {
        options: ['Pending', 'Approved', 'Rejected'],
        required: true,
        defaultValue: 'Pending',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 13 — email templates: communication templates for automation.
  // ---------------------------------------------------------------------
  {
    key: 'email_templates',
    label: 'Email templates',
    description:
      'Communication templates: welcome, payment reminder, document reminder, project update, invoice. Used by the email automation system.',
    permissionModule: 'communication',
    suite: 'shared',
    icon: 'mail',
    refPrefix: 'ET',
    titleField: 'title',
    fields: [
      f('title', 'Template name', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('purpose', 'Purpose', 'select', {
        required: true,
        options: ['Welcome', 'Payment reminder', 'Document reminder', 'Project update', 'Invoice', 'Follow-up', 'Other'],
        listColumn: true,
        sortOrder: 20,
      }),
      f('subject', 'Subject line', 'text', { required: true, listColumn: true, sortOrder: 30 }),
      f('body', 'Email body', 'textarea', { required: true, listColumn: false, sortOrder: 40 }),
      f('isActive', 'Active', 'boolean', { defaultValue: 'true', listColumn: true, sortOrder: 50 }),
      f('notes', 'Notes', 'textarea', { listColumn: false, sortOrder: 60 }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 14 — email logs: communication audit trail.
  // ---------------------------------------------------------------------
  {
    key: 'email_logs',
    label: 'Email logs',
    description:
      'Sent-email audit trail: who sent what to whom, linked to lead, deal, client or project.',
    permissionModule: 'communication',
    suite: 'shared',
    icon: 'mail',
    refPrefix: 'EML',
    titleField: 'subject',
    fields: [
      f('subject', 'Subject', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('to', 'To', 'text', { required: true, listColumn: true, sortOrder: 20 }),
      f('cc', 'CC', 'text', { listColumn: false, sortOrder: 25 }),
      f('bodyPreview', 'Body preview', 'textarea', { listColumn: false, sortOrder: 30 }),
      f('template', 'Template used', 'text', { listColumn: true, sortOrder: 35 }),
      f('linkedType', 'Linked type', 'select', {
        options: ['Lead', 'Deal', 'Client', 'Project', 'Document', 'Payment', 'Other'],
        listColumn: true,
        sortOrder: 40,
      }),
      f('linkedRef', 'Linked record ref', 'text', { listColumn: true, sortOrder: 50 }),
      f('sentBy', 'Sent by', 'text', { listColumn: true, sortOrder: 60 }),
      f('sentAt', 'Sent at', 'date', { required: true, listColumn: true, sortOrder: 70 }),
      f('status', 'Status', 'status', {
        options: ['Sent', 'Delivered', 'Bounced', 'Failed'],
        required: true,
        defaultValue: 'Sent',
        align: 'right',
        listColumn: true,
        sortOrder: 80,
      }),
    ],
  },

  // ---------------------------------------------------------------------
  // Build step 15 — targets: BDM / RM / SM / AVP target allocation by CRM Head.
  // ---------------------------------------------------------------------
  {
    key: 'targets',
    label: 'Targets',
    description:
      'Sales target allocation per BDM / RM / SM / AVP: cluster-wise targets, revenue, deals, collection. Assigned by CRM Head.',
    permissionModule: 'employee',
    suite: 'shared',
    icon: 'target',
    refPrefix: 'TGT',
    titleField: 'name',
    fields: [
      f('name', 'Target holder', 'text', { required: true, listColumn: true, sortOrder: 10 }),
      f('role', 'Role', 'select', {
        required: true,
        options: ['BDM', 'RM', 'SM', 'AVP', 'Sales Head'],
        listColumn: true,
        sortOrder: 20,
      }),
      f('cluster', 'Cluster / Territory', 'text', { required: true, listColumn: true, sortOrder: 30 }),
      f('period', 'Period', 'text', { required: true, listColumn: true, sortOrder: 40 }),
      f('revenueTarget', 'Revenue target (₹L)', 'currency', { required: true, align: 'right', min: 0, listColumn: true, sortOrder: 50 }),
      f('dealsTarget', 'Deals target', 'number', { align: 'right', min: 0, listColumn: true, sortOrder: 60 }),
      f('collectionTarget', 'Collection target (₹L)', 'currency', { align: 'right', min: 0, listColumn: true, sortOrder: 70 }),
      f('revenueAchieved', 'Revenue achieved (₹L)', 'currency', { defaultValue: '0', align: 'right', min: 0, listColumn: true, sortOrder: 80 }),
      f('collectionAchieved', 'Collection achieved (₹L)', 'currency', { defaultValue: '0', align: 'right', min: 0, listColumn: true, sortOrder: 90 }),
      f('achievementPercent', 'Achievement %', 'percent', { align: 'right', listColumn: true, sortOrder: 100 }),
      f('pendingReminder', 'Pending target reminder', 'boolean', { defaultValue: 'false', listColumn: true, sortOrder: 110 }),
      f('notes', 'Notes', 'textarea', { listColumn: false, sortOrder: 120 }),
      f('status', 'Status', 'status', {
        options: ['Active', 'Completed', 'Overdue'],
        required: true,
        defaultValue: 'Active',
        align: 'right',
        listColumn: true,
        sortOrder: 130,
      }),
    ],
  },
];
