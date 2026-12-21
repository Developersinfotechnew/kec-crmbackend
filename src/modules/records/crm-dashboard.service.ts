import { DataRecord } from './record.model.js';
import { dealsPipeline, type DealPipeline } from './record.service.js';

/**
 * The CRM dashboard roll-up.
 *
 * One endpoint, plain reads over the live registers. No new engine, no
 * stored aggregates: every figure is computed from the rows as they are
 * right now, so a dashboard tile can never show static demo data.
 *
 * Money is whole-number ₹ lakhs, matching every register field.
 */

export interface CrmDashboard {
  pipeline: DealPipeline;
  winRate: number;
  leads: {
    byStatus: Array<{ status: string; count: number }>;
    openValue: number;
    followUpsDue: number;
  };
  clients: {
    byStatus: Array<{ status: string; count: number }>;
    total: number;
  };
  tenders: {
    open: Array<{ ref: string; client: string; value: number; due: string; emd: number }>;
    openValue: number;
    emdOut: number;
  };
  quotations: {
    byResponse: Array<{ status: string; count: number }>;
    openValue: number;
  };
  contracts: {
    byStatus: Array<{ status: string; count: number }>;
    activeValue: number;
  };
  invoices: {
    byStatus: Array<{ status: string; count: number }>;
    openValue: number;
    overdue: Array<{ ref: string; client: string; amount: number; due: string; days: number }>;
    aging: { current: number; d30: number; d60: number; d90: number };
  };
  payments: {
    collected: number;
    unverified: number;
    byMethod: Array<{ method: string; amount: number }>;
    monthly: Array<{ label: string; amount: number }>;
  };
  campaigns: {
    rows: Array<{ name: string; channel: string; cost: number; closedValue: number; roi: number }>;
    totalCost: number;
    totalClosed: number;
  };
  dealsByService: Array<{ service: string; openValue: number; closedValue: number }>;
  dealsByOwner: Array<{ owner: string; openValue: number; closedValue: number }>;
  calendar: {
    upcoming: Array<{ title: string; date: string; kind: string; owner: string }>;
  };
  notes: {
    openFollowUps: number;
    recent: Array<{ text: string; meta: string; followUp: boolean; author: string }>;
  };
  // New sections per PDF requirements
  paymentMilestones: {
    byStatus: Array<{ status: string; count: number }>;
    totalDue: number;
    totalReceived: number;
    overdue: number;
  };
  documents: {
    byStatus: Array<{ status: string; count: number }>;
    pendingUpload: number;
    remindersSent: number;
  };
  targets: {
    totalTarget: number;
    totalAchieved: number;
    byHolder: Array<{ name: string; role: string; target: number; achieved: number; pct: number }>;
  };
  deletionRequests: {
    pending: number;
    approved: number;
    rejected: number;
  };
  leadsBySource: Array<{ source: string; count: number }>;
  dealsByDivision: Array<{ division: string; count: number; value: number }>;
}

async function rows(typeKey: string): Promise<Array<{ ref: string; data: Record<string, unknown> }>> {
  const docs = await DataRecord.find({ typeKey, deletedAt: null }).select('ref data').exec();
  return docs.map((d) => ({ ref: d.ref, data: d.data as Record<string, unknown> }));
}

function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function dateStr(v: unknown): string {
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

export async function crmDashboard(): Promise<CrmDashboard> {
  const [
    pipeline,
    leadRows,
    clientRows,
    tenderRows,
    quoteRows,
    contractRows,
    invoiceRows,
    paymentRows,
    campaignRows,
    dealRows,
    calendarRows,
    noteRows,
    pmRows,
    docRows,
    targetRows,
    delReqRows,
  ] = await Promise.all([
    dealsPipeline(),
    rows('leads'),
    rows('clients'),
    rows('tenders'),
    rows('quotations'),
    rows('contracts'),
    rows('invoices'),
    rows('payments'),
    rows('campaigns'),
    rows('deals'),
    rows('calendar'),
    rows('notes'),
    rows('payment_milestones'),
    rows('project_documents'),
    rows('targets'),
    rows('deletion_requests'),
  ]);

  const today = new Date();

  // ---- leads ----
  const leadStatus = new Map<string, number>();
  let leadOpenValue = 0;
  let leadFollowUpsDue = 0;
  for (const r of leadRows) {
    const status = String(r.data.status ?? 'New');
    leadStatus.set(status, (leadStatus.get(status) ?? 0) + 1);
    if (!['Converted', 'Unqualified'].includes(status)) {
      leadOpenValue += num(r.data.value);
      const fu = new Date(String(r.data.nextFollowUp ?? ''));
      if (!Number.isNaN(fu.getTime()) && fu.getTime() <= today.getTime() + 5 * 86_400_000) {
        leadFollowUpsDue += 1;
      }
    }
  }

  // ---- clients ----
  const clientStatus = new Map<string, number>();
  for (const r of clientRows) {
    const status = String(r.data.status ?? 'Prospect');
    clientStatus.set(status, (clientStatus.get(status) ?? 0) + 1);
  }

  // ---- tenders: open rows, ordered by due date ----
  const openTenders = tenderRows
    .filter((r) => String(r.data.outcome ?? 'Open') === 'Open')
    .map((r) => {
      const fallback = new Date(String(r.data.noticeDate ?? today));
      fallback.setDate(fallback.getDate() + 45);
      const due = r.data.submissionDate
        ? new Date(String(r.data.submissionDate))
        : Number.isNaN(fallback.getTime())
          ? today
          : fallback;
      return {
        ref: r.ref,
        client: String(r.data.client ?? ''),
        value: num(r.data.value),
        due: dateStr(due),
        emd: num(r.data.emd),
      };
    })
    .sort((a, b) => a.due.localeCompare(b.due));

  // ---- quotations ----
  const quoteResponse = new Map<string, number>();
  let quoteOpenValue = 0;
  for (const r of quoteRows) {
    const resp = String(r.data.response ?? 'Under review');
    quoteResponse.set(resp, (quoteResponse.get(resp) ?? 0) + 1);
    if (resp === 'Under review') quoteOpenValue += num(r.data.total);
  }

  // ---- contracts ----
  const contractStatus = new Map<string, number>();
  let contractActiveValue = 0;
  for (const r of contractRows) {
    const status = String(r.data.status ?? 'Draft');
    contractStatus.set(status, (contractStatus.get(status) ?? 0) + 1);
    if (status === 'Signed' || status === 'In execution') {
      contractActiveValue += num(r.data.value);
    }
  }

  // ---- invoices: open balance, overdue list, aging buckets ----
  const invoiceStatus = new Map<string, number>();
  let invoiceOpenValue = 0;
  const aging = { current: 0, d30: 0, d60: 0, d90: 0 };
  const overdueInvoices: CrmDashboard['invoices']['overdue'] = [];
  for (const r of invoiceRows) {
    const status = String(r.data.status ?? 'Draft');
    invoiceStatus.set(status, (invoiceStatus.get(status) ?? 0) + 1);
    const balance = num(r.data.amount) - num(r.data.paid);
    if (['Draft', 'Sent', 'Partial', 'Overdue', 'Disputed'].includes(status) && balance > 0) {
      invoiceOpenValue += balance;
      const due = new Date(String(r.data.dueDate ?? ''));
      if (!Number.isNaN(due.getTime())) {
        const days = Math.floor((today.getTime() - due.getTime()) / 86_400_000);
        if (days > 0) {
          overdueInvoices.push({
            ref: r.ref,
            client: String(r.data.client ?? ''),
            amount: balance,
            due: dateStr(due),
            days,
          });
          if (days <= 30) aging.d30 += balance;
          else if (days <= 60) aging.d60 += balance;
          else aging.d90 += balance;
        } else {
          aging.current += balance;
        }
      } else {
        aging.current += balance;
      }
    }
  }
  overdueInvoices.sort((a, b) => b.days - a.days);

  // ---- payments: collection, methods, last six months ----
  let collected = 0;
  let unverified = 0;
  const byMethod = new Map<string, number>();
  const monthly: CrmDashboard['payments']['monthly'] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    monthly.push({
      label: d.toLocaleString('en-IN', { month: 'short' }),
      amount: 0,
    });
  }
  for (const r of paymentRows) {
    const amount = num(r.data.amount);
    collected += amount;
    if (String(r.data.status ?? 'Unverified') === 'Unverified') unverified += amount;
    const method = String(r.data.method ?? 'Other');
    byMethod.set(method, (byMethod.get(method) ?? 0) + amount);
  }
  // Fill the monthly buckets by matching month names from the payment dates.
  for (const r of paymentRows) {
    const pdate = new Date(String(r.data.date ?? ''));
    if (Number.isNaN(pdate.getTime())) continue;
    const label = pdate.toLocaleString('en-IN', { month: 'short' });
    const entry = monthly.find((m) => m.label === label);
    if (entry) entry.amount += num(r.data.amount);
  }

  // ---- campaigns: ROI = closed value ÷ cost ----
  let totalCost = 0;
  let totalClosed = 0;
  const campaignRowsOut = campaignRows.map((r) => {
    const cost = num(r.data.cost);
    const closedValue = num(r.data.closedValue);
    totalCost += cost;
    totalClosed += closedValue;
    return {
      name: String(r.data.name ?? r.ref),
      channel: String(r.data.channel ?? ''),
      cost,
      closedValue,
      roi: cost > 0 ? Number((closedValue / cost).toFixed(1)) : 0,
    };
  });

  // ---- deals by service: open vs closed value ----
  const serviceMap = new Map<string, { openValue: number; closedValue: number }>();
  for (const r of dealRows) {
    const service = String(r.data.service ?? 'Other') || 'Other';
    const bucket = serviceMap.get(service) ?? { openValue: 0, closedValue: 0 };
    const stage = String(r.data.stage ?? '');
    if (stage === 'Won') bucket.closedValue += num(r.data.value);
    else if (stage !== 'Lost') bucket.openValue += num(r.data.value);
    serviceMap.set(service, bucket);
  }

  // ---- deals by owner: open vs closed value, the team KPI base ----
  const ownerMap = new Map<string, { openValue: number; closedValue: number }>();
  for (const r of dealRows) {
    const owner = String(r.data.owner ?? 'Unassigned') || 'Unassigned';
    const bucket = ownerMap.get(owner) ?? { openValue: 0, closedValue: 0 };
    const stage = String(r.data.stage ?? '');
    if (stage === 'Won') bucket.closedValue += num(r.data.value);
    else if (stage !== 'Lost') bucket.openValue += num(r.data.value);
    ownerMap.set(owner, bucket);
  }

  // ---- calendar: next scheduled events ----
  const upcoming = calendarRows
    .filter((r) => String(r.data.status ?? 'Scheduled') === 'Scheduled')
    .map((r) => ({
      title: String(r.data.title ?? r.ref),
      date: dateStr(r.data.date),
      kind: String(r.data.kind ?? ''),
      owner: String(r.data.owner ?? ''),
    }))
    .filter((e) => e.date !== '')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 8);

  // ---- notes: follow-ups open, most recent five ----
  const openFollowUps = noteRows.filter(
    (r) => String(r.data.status ?? 'Open') === 'Open' && r.data.followUp === true,
  ).length;
  const recent = noteRows
    .map((r) => ({
      text: String(r.data.body ?? ''),
      meta: `${String(r.data.parentType ?? '')} · ${String(r.data.parentRef ?? '')}`,
      followUp: r.data.followUp === true,
      author: String(r.data.author ?? ''),
    }))
    .slice(0, 5);

  const won = pipeline.won;
  const lost = pipeline.lost;
  const winRate = won + lost > 0 ? Math.round((won / (won + lost)) * 100) : 0;

  // ---- payment milestones ----
  const pmByStatus = new Map<string, number>();
  let pmTotalDue = 0;
  let pmTotalReceived = 0;
  let pmOverdue = 0;
  for (const r of pmRows) {
    const status = String(r.data.status ?? 'Pending');
    pmByStatus.set(status, (pmByStatus.get(status) ?? 0) + 1);
    pmTotalDue += num(r.data.amount);
    pmTotalReceived += num(r.data.receivedAmount);
    if (status === 'Overdue') pmOverdue += num(r.data.amount);
  }

  // ---- project documents ----
  const docByStatus = new Map<string, number>();
  let docPendingUpload = 0;
  let docRemindersSent = 0;
  for (const r of docRows) {
    const status = String(r.data.status ?? 'Pending');
    docByStatus.set(status, (docByStatus.get(status) ?? 0) + 1);
    if (r.data.uploaded !== true) docPendingUpload += 1;
    if (r.data.reminderSent === true) docRemindersSent += 1;
  }

  // ---- targets ----
  const targetByHolder: Array<{ name: string; role: string; target: number; achieved: number; pct: number }> = [];
  let totalTarget = 0;
  let totalAchieved = 0;
  for (const r of targetRows) {
    const t = num(r.data.revenueTarget);
    const a = num(r.data.revenueAchieved);
    const pct = t > 0 ? Math.round((a / t) * 100) : 0;
    totalTarget += t;
    totalAchieved += a;
    targetByHolder.push({ name: String(r.data.name ?? r.ref), role: String(r.data.role ?? ''), target: t, achieved: a, pct });
  }
  targetByHolder.sort((a, b) => (b.target + b.achieved) - (a.target + a.achieved));

  // ---- deletion requests ----
  const delByStatus = new Map<string, number>();
  for (const r of delReqRows) {
    const status = String(r.data.status ?? 'Pending');
    delByStatus.set(status, (delByStatus.get(status) ?? 0) + 1);
  }

  // ---- leads by source ----
  const leadSourceMap = new Map<string, number>();
  for (const r of leadRows) {
    const src = String(r.data.source ?? 'Other');
    leadSourceMap.set(src, (leadSourceMap.get(src) ?? 0) + 1);
  }

  // ---- deals by division ----
  const dealDivMap = new Map<string, { count: number; value: number }>();
  for (const r of dealRows) {
    const div = String(r.data.division ?? r.data.service ?? 'Other') || 'Other';
    const bucket = dealDivMap.get(div) ?? { count: 0, value: 0 };
    const stage = String(r.data.stage ?? '');
    if (stage !== 'Lost') {
      bucket.count += 1;
      bucket.value += num(r.data.value);
    }
    dealDivMap.set(div, bucket);
  }

  return {
    pipeline,
    winRate,
    leads: {
      byStatus: [...leadStatus.entries()].map(([status, count]) => ({ status, count })),
      openValue: leadOpenValue,
      followUpsDue: leadFollowUpsDue,
    },
    clients: {
      byStatus: [...clientStatus.entries()].map(([status, count]) => ({ status, count })),
      total: clientRows.length,
    },
    tenders: {
      open: openTenders,
      openValue: openTenders.reduce((s, t) => s + t.value, 0),
      emdOut: openTenders.reduce((s, t) => s + t.emd, 0),
    },
    quotations: {
      byResponse: [...quoteResponse.entries()].map(([status, count]) => ({ status, count })),
      openValue: quoteOpenValue,
    },
    contracts: {
      byStatus: [...contractStatus.entries()].map(([status, count]) => ({ status, count })),
      activeValue: contractActiveValue,
    },
    invoices: {
      byStatus: [...invoiceStatus.entries()].map(([status, count]) => ({ status, count })),
      openValue: invoiceOpenValue,
      overdue: overdueInvoices.slice(0, 5),
      aging,
    },
    payments: {
      collected,
      unverified,
      byMethod: [...byMethod.entries()].map(([method, amount]) => ({ method, amount })),
      monthly,
    },
    campaigns: {
      rows: campaignRowsOut,
      totalCost,
      totalClosed,
    },
    dealsByService: [...serviceMap.entries()].map(([service, v]) => ({
      service,
      openValue: v.openValue,
      closedValue: v.closedValue,
    })),
    dealsByOwner: [...ownerMap.entries()]
      .map(([owner, v]) => ({ owner, openValue: v.openValue, closedValue: v.closedValue }))
      .sort((a, b) => b.openValue + b.closedValue - (a.openValue + a.closedValue)),
    calendar: { upcoming },
    notes: { openFollowUps, recent },
    paymentMilestones: {
      byStatus: [...pmByStatus.entries()].map(([status, count]) => ({ status, count })),
      totalDue: pmTotalDue,
      totalReceived: pmTotalReceived,
      overdue: pmOverdue,
    },
    documents: {
      byStatus: [...docByStatus.entries()].map(([status, count]) => ({ status, count })),
      pendingUpload: docPendingUpload,
      remindersSent: docRemindersSent,
    },
    targets: {
      totalTarget,
      totalAchieved,
      byHolder: targetByHolder,
    },
    deletionRequests: {
      pending: delByStatus.get('Pending') ?? 0,
      approved: delByStatus.get('Approved') ?? 0,
      rejected: delByStatus.get('Rejected') ?? 0,
    },
    leadsBySource: [...leadSourceMap.entries()].map(([source, count]) => ({ source, count })),
    dealsByDivision: [...dealDivMap.entries()].map(([division, v]) => ({ division, count: v.count, value: v.value })),
  };
}
