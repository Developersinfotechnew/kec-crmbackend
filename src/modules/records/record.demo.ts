import type { IActor } from './record.model.js';

/**
 * First-boot demo rows, one per register.
 *
 * These exist so a fresh deployment shows a populated pipeline instead of
 * empty tables. They are NOT business data:
 *
 *   - they land only when a register has zero live rows (seed-sync);
 *   - the first real create in a register soft-deletes its demo rows
 *     (clearDemoRows), so live data replaces the samples;
 *   - every demo row is written by the DEMO_ACTOR, which is the marker
 *     the clear pass filters on.
 *
 * Money is whole-number ₹ lakhs, like every other figure in the CRM.
 */

export const DEMO_ACTOR: IActor = {
  id: '',
  email: 'seed@kec.local',
  name: 'System seed',
};

export interface DemoRow {
  typeKey: string;
  data: Record<string, unknown>;
}

export const DEMO_SEED: DemoRow[] = [
  // ------------------------------------------------------------------
  // Clients
  // ------------------------------------------------------------------
  {
    typeKey: 'clients',
    data: {
      name: 'Shree Agro Energy Pvt Ltd',
      code: 'SAE-01',
      industry: 'Sugar mill',
      region: 'North',
      contactName: 'Arvind Shukla',
      contactEmail: 'arvind@shreeagro.in',
      contactPhone: '9822010001',
      creditTerms: 'Net 30 days from certified bill',
      source: 'Existing client',
      status: 'Client',
    },
  },
  {
    typeKey: 'clients',
    data: {
      name: 'Patil Agro Energy LLP',
      code: 'PAE-02',
      industry: 'CBG park',
      region: 'West',
      contactName: 'Arun Patil',
      contactEmail: 'arun@patilagro.in',
      contactPhone: '9822020002',
      creditTerms: '10% advance, 5% retention',
      source: 'Referral',
      status: 'Client',
    },
  },
  {
    typeKey: 'clients',
    data: {
      name: 'Coastal Biogas Ventures',
      code: 'CBV-03',
      industry: 'CBG park',
      region: 'South',
      contactName: 'Meera Nair',
      contactEmail: 'meera@coastalbiogas.com',
      contactPhone: '9847002211',
      creditTerms: '',
      source: 'Website',
      status: 'Prospect',
    },
  },
  {
    typeKey: 'clients',
    data: {
      name: 'Sunrise Dairy & Foods',
      code: 'SDF-04',
      industry: 'Dairy',
      region: 'East',
      contactName: 'Rakesh Verma',
      contactEmail: 'rakesh@sunrisedairy.in',
      contactPhone: '9839001104',
      creditTerms: 'Net 45 days',
      source: 'Tender portal',
      status: 'Prospect',
    },
  },

  // ------------------------------------------------------------------
  // Leads
  // ------------------------------------------------------------------
  {
    typeKey: 'leads',
    data: {
      company: 'Coastal Biogas Ventures',
      contact: 'Meera Nair',
      source: 'Website',
      service: 'O&M',
      owner: 'Vikram Singh',
      value: 45,
      nextFollowUp: new Date('2026-11-06'),
      status: 'New',
    },
  },
  {
    typeKey: 'leads',
    data: {
      company: 'Sunrise Dairy & Foods',
      contact: 'Rakesh Verma',
      source: 'Tender portal',
      service: 'EPC',
      owner: 'Vikram Singh',
      value: 240,
      nextFollowUp: new Date('2026-11-10'),
      status: 'Contacted',
    },
  },
  {
    typeKey: 'leads',
    data: {
      company: 'GreenField Sugar Mills',
      contact: 'D. K. Joshi',
      source: 'Expo',
      service: 'EPTP',
      owner: 'Neha Sharma',
      value: 180,
      nextFollowUp: new Date('2026-11-15'),
      status: 'Contacted',
    },
  },
  {
    typeKey: 'leads',
    data: {
      company: 'Kaveri Bioenergy',
      contact: 'S. Iyer',
      source: 'Referral',
      service: 'PMC',
      owner: 'Vikram Singh',
      value: 120,
      nextFollowUp: new Date('2026-11-20'),
      status: 'Qualified',
    },
  },

  // ------------------------------------------------------------------
  // Deals (cross-refs use demo ref numbers: DL-0001… etc.)
  // ------------------------------------------------------------------
  {
    typeKey: 'deals',
    data: {
      title: 'Shree Agro — 150 TPD CBG (EPC)',
      client: 'Shree Agro Energy Pvt Ltd',
      service: 'EPC',
      value: 500,
      probability: 100,
      stage: 'Won',
      owner: 'Neha Sharma',
      expectedClose: new Date('2026-10-15'),
      contractRef: 'CT-0001',
    },
  },
  {
    typeKey: 'deals',
    data: {
      title: 'Patil Agro — CBG park PMC',
      client: 'Patil Agro Energy LLP',
      service: 'PMC',
      value: 350,
      probability: 40,
      stage: 'Proposal',
      owner: 'Neha Sharma',
      expectedClose: new Date('2026-12-10'),
    },
  },
  {
    typeKey: 'deals',
    data: {
      title: 'Coastal Biogas — O&M retainer',
      client: 'Coastal Biogas Ventures',
      service: 'O&M',
      value: 400,
      probability: 70,
      stage: 'Negotiation',
      owner: 'Vikram Singh',
      expectedClose: new Date('2026-11-30'),
    },
  },
  {
    typeKey: 'deals',
    data: {
      title: 'Sunrise Dairy — EPTP feasibility',
      client: 'Sunrise Dairy & Foods',
      service: 'EPTP',
      value: 250,
      probability: 30,
      stage: 'Technical',
      owner: 'Vikram Singh',
      expectedClose: new Date('2027-01-15'),
    },
  },
  {
    typeKey: 'deals',
    data: {
      title: 'GreenField Sugar — Turnkey EPC',
      client: 'GreenField Sugar Mills',
      service: 'EPC',
      value: 600,
      probability: 50,
      stage: 'Qualified',
      owner: 'Neha Sharma',
      expectedClose: new Date('2027-03-01'),
    },
  },
  {
    typeKey: 'deals',
    data: {
      title: 'Kaveri Bioenergy — PMC',
      client: 'Kaveri Bioenergy',
      service: 'PMC',
      value: 150,
      probability: 0,
      stage: 'Lost',
      owner: 'Vikram Singh',
      expectedClose: new Date('2026-09-30'),
      lossReason: 'Client chose their own PMC',
    },
  },

  // ------------------------------------------------------------------
  // Tenders / RFPs
  // ------------------------------------------------------------------
  {
    typeKey: 'tenders',
    data: {
      refNo: 'GJCB-2026-041',
      client: 'Patil Agro Energy LLP',
      service: 'PMC',
      value: 350,
      noticeDate: new Date('2026-10-20'),
      preBidMeeting: new Date('2026-10-28'),
      clarifications: [
        { q: 'Site access window', a: 'Mon–Sat, 8am–6pm', on: '2026-10-24' },
      ],
      emd: 5,
      submissionStatus: 'Not yet',
      linkedDeal: 'DL-0002',
      outcome: 'Open',
    },
  },
  {
    typeKey: 'tenders',
    data: {
      refNo: 'UPCB-2026-0087',
      client: 'Shree Agro Energy Pvt Ltd',
      service: 'EPC',
      value: 500,
      noticeDate: new Date('2026-08-12'),
      preBidMeeting: new Date('2026-08-20'),
      emd: 10,
      submissionDate: new Date('2026-09-01'),
      submissionStatus: 'Submitted',
      linkedDeal: 'DL-0001',
      outcome: 'Awarded',
    },
  },
  {
    typeKey: 'tenders',
    data: {
      refNo: 'TNEB-2026-112',
      client: 'Coastal Biogas Ventures',
      service: 'O&M',
      value: 400,
      noticeDate: new Date('2026-10-05'),
      emd: 4,
      submissionDate: new Date('2026-10-25'),
      submissionStatus: 'Submitted',
      outcome: 'Lost',
    },
  },

  // ------------------------------------------------------------------
  // Quotations
  // ------------------------------------------------------------------
  {
    typeKey: 'quotations',
    data: {
      title: 'Patil CBG park — offer',
      against: 'DL-0002',
      revision: 'Rev A',
      lineItems: [
        { item: 'PMC services — Phase 1', qty: 1, rate: 300, amount: 300 },
        { item: 'Mobilisation', qty: 1, rate: 50, amount: 50 },
      ],
      total: 350,
      submittedDate: new Date('2026-10-10'),
      validTill: new Date('2026-11-10'),
      response: 'Under review',
    },
  },
  {
    typeKey: 'quotations',
    data: {
      title: 'Coastal O&M retainer — offer',
      against: 'DL-0003',
      revision: 'Rev B',
      lineItems: [
        { item: 'Annual O&M retainer', qty: 1, rate: 400, amount: 400 },
      ],
      total: 380,
      submittedDate: new Date('2026-10-18'),
      validTill: new Date('2026-11-18'),
      response: 'Accepted',
    },
  },

  // ------------------------------------------------------------------
  // Contracts
  // ------------------------------------------------------------------
  {
    typeKey: 'contracts',
    data: {
      title: 'Shree Agro 150 TPD — EPC contract',
      client: 'Shree Agro Energy Pvt Ltd',
      linkedDeal: 'DL-0001',
      value: 500,
      terms: '10% advance, 5% retention, net 30 days from certified bill',
      startDate: new Date('2026-10-20'),
      endDate: new Date('2027-09-30'),
      linkedQuotation: 'QT-0001',
      status: 'Signed',
    },
  },
  {
    typeKey: 'contracts',
    data: {
      title: 'Coastal O&M retainer',
      client: 'Coastal Biogas Ventures',
      linkedDeal: 'DL-0003',
      value: 400,
      terms: 'Monthly retainer, 15-day payment window',
      startDate: new Date('2026-09-01'),
      endDate: new Date('2027-08-31'),
      status: 'In execution',
    },
  },

  // ------------------------------------------------------------------
  // Invoices
  // ------------------------------------------------------------------
  {
    typeKey: 'invoices',
    data: {
      title: 'Shree Agro — Bill 01 (advance)',
      against: 'CT-0001',
      client: 'Shree Agro Energy Pvt Ltd',
      lineItems: [{ item: 'Advance — 10%', qty: 1, rate: 50, amount: 50 }],
      amount: 50,
      dueDate: new Date('2026-10-20'),
      paid: 50,
      status: 'Paid',
    },
  },
  {
    typeKey: 'invoices',
    data: {
      title: 'Coastal O&M — Sep 2026',
      against: 'REC-0001',
      client: 'Coastal Biogas Ventures',
      amount: 10,
      dueDate: new Date('2026-10-15'),
      paid: 0,
      recurringPlan: 'REC-0001',
      status: 'Overdue',
    },
  },
  {
    typeKey: 'invoices',
    data: {
      title: 'Shree Agro — Bill 02 (JFR)',
      against: 'CT-0001',
      client: 'Shree Agro Energy Pvt Ltd',
      amount: 100,
      dueDate: new Date('2026-11-10'),
      paid: 40,
      status: 'Partial',
    },
  },

  // ------------------------------------------------------------------
  // Payments
  // ------------------------------------------------------------------
  {
    typeKey: 'payments',
    data: {
      invoiceRef: 'INV-0001',
      client: 'Shree Agro Energy Pvt Ltd',
      amount: 50,
      date: new Date('2026-10-22'),
      method: 'NEFT',
      reference: 'UTR-881234',
      status: 'Verified',
    },
  },
  {
    typeKey: 'payments',
    data: {
      invoiceRef: 'INV-0003',
      client: 'Shree Agro Energy Pvt Ltd',
      amount: 40,
      date: new Date('2026-11-01'),
      method: 'RTGS',
      reference: 'RTGS-55671',
      status: 'Verified',
    },
  },

  // ------------------------------------------------------------------
  // Recurring
  // ------------------------------------------------------------------
  {
    typeKey: 'recurring',
    data: {
      title: 'Coastal O&M monthly retainer',
      client: 'Coastal Biogas Ventures',
      amount: 10,
      frequency: 'Monthly',
      start: new Date('2026-09-01'),
      nextRun: new Date('2026-12-01'),
      lastInvoice: 'INV-0002',
      status: 'Active',
    },
  },

  // ------------------------------------------------------------------
  // Notes
  // ------------------------------------------------------------------
  {
    typeKey: 'notes',
    data: {
      body: 'Site visit at the Nashik plant; owner confirmed the PMC budget for FY27.',
      parentType: 'deal',
      parentRef: 'DL-0002',
      author: 'Neha Sharma',
      followUp: true,
      status: 'Open',
    },
  },
  {
    typeKey: 'notes',
    data: {
      body: 'Coastal tender clarifications sent; client to respond by 6 Nov.',
      parentType: 'tender',
      parentRef: 'TD-0003',
      author: 'Vikram Singh',
      followUp: true,
      status: 'Open',
    },
  },
  {
    typeKey: 'notes',
    data: {
      body: 'No response after three attempts; park the lead for now.',
      parentType: 'lead',
      parentRef: 'LD-0001',
      author: 'Vikram Singh',
      followUp: false,
      status: 'Closed',
    },
  },

  // ------------------------------------------------------------------
  // Calendar
  // ------------------------------------------------------------------
  {
    typeKey: 'calendar',
    data: {
      title: 'Client site visit — Sunrise Dairy',
      kind: 'Meeting',
      date: new Date('2026-11-08'),
      owner: 'Vikram Singh',
      linkedRecord: 'DL-0004',
      status: 'Scheduled',
    },
  },
  {
    typeKey: 'calendar',
    data: {
      title: 'Tender submission deadline — GJCB-2026-041',
      kind: 'Bid due date',
      date: new Date('2026-11-15'),
      owner: 'Neha Sharma',
      linkedRecord: 'TD-0001',
      status: 'Scheduled',
    },
  },
  {
    typeKey: 'calendar',
    data: {
      title: 'Follow-up: Coastal O&M negotiation',
      kind: 'Follow-up',
      date: new Date('2026-11-05'),
      owner: 'Vikram Singh',
      linkedRecord: 'DL-0003',
      status: 'Scheduled',
    },
  },

  // ------------------------------------------------------------------
  // Campaigns
  // ------------------------------------------------------------------
  {
    typeKey: 'campaigns',
    data: {
      name: 'Agri Expo Indore 2026',
      channel: 'Expo',
      cost: 12,
      period: 'Aug – Sep 2026',
      leadsGenerated: 18,
      dealsClosed: 1,
      closedValue: 500,
      status: 'Completed',
    },
  },
  {
    typeKey: 'campaigns',
    data: {
      name: 'Tender portal watch — CBG sector',
      channel: 'Portal',
      cost: 4,
      period: 'Oct 2026',
      leadsGenerated: 6,
      dealsClosed: 0,
      closedValue: 0,
      status: 'Running',
    },
  },

  // ------------------------------------------------------------------
  // Employees
  // ------------------------------------------------------------------
  {
    typeKey: 'employees',
    data: {
      name: 'Neha Sharma',
      role: 'Sales engineer',
      territory: 'West',
      email: 'neha.sharma@kec.in',
      phone: '9822011001',
      status: 'Active',
    },
  },
  {
    typeKey: 'employees',
    data: {
      name: 'Vikram Singh',
      role: 'Sales engineer',
      territory: 'South',
      email: 'vikram.singh@kec.in',
      phone: '9833022002',
      status: 'Active',
    },
  },
  {
    typeKey: 'employees',
    data: {
      name: 'Sunita Rao',
      role: 'Account manager',
      territory: 'North',
      email: 'sunita.rao@kec.in',
      phone: '9845033003',
      status: 'Active',
    },
  },
];
