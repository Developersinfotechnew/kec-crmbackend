/**
 * Social media platform adapters.
 *
 * Each adapter takes the raw platform payload and returns a normalised object
 * whose keys match the CRM lead register's field keys. Unmappable fields are
 * omitted — the webhook service fills in defaults.
 */

export interface NormalisedLead {
  company: string;
  contact: string;
  contactEmail: string;
  contactPhone: string;
  source: string;
  service: string;
  owner: string;
  value: number;
  status: string;
  meetingNotes: string;
  nextActionDate: string;
  followUpStatus: string;
  lastUpdated: string;
  escalated: boolean;
  convertedDeal: string;
  firstPaymentReceived: boolean;
}

function blank(): NormalisedLead {
  return {
    company: '',
    contact: '',
    contactEmail: '',
    contactPhone: '',
    source: 'Social Media',
    service: '',
    owner: '',
    value: 0,
    status: 'New Lead',
    meetingNotes: '',
    nextActionDate: '',
    followUpStatus: 'Scheduled',
    lastUpdated: '',
    escalated: false,
    convertedDeal: '',
    firstPaymentReceived: false,
  };
}

function pick(obj: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
    if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  }
  return '';
}

function pickNum(obj: Record<string, unknown>, keys: string[]): number {
  const s = pick(obj, keys);
  const n = Number(s.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

/**
 * Facebook Lead Ads webhook payload.
 *
 * Facebook sends form submissions with field names like `full_name`, `email`,
 * `phone_number`, etc. Page name gives us the company context.
 */
export function adaptFacebook(payload: Record<string, unknown>): NormalisedLead {
  const out = blank();
  const data = (payload.data ?? payload) as Record<string, unknown>;

  out.company = pick(data, ['page_name', 'pageName', 'company_name', 'companyName', 'ad_name']) || 'Facebook Lead';
  out.contact = pick(data, ['full_name', 'fullName', 'name', 'first_name', 'firstName']);
  out.contactEmail = pick(data, ['email', 'email_address']);
  out.contactPhone = pick(data, ['phone_number', 'phone', 'mobile_number', 'phoneNumber']);
  out.service = pick(data, ['service_interest', 'serviceInterest', 'service', 'interested_in']);
  out.value = pickNum(data, ['budget', 'budget_inr', 'value', 'project_value']);
  out.meetingNotes = pick(data, ['message', 'comments', 'notes', 'inquiry']);

  return out;
}

/**
 * Instagram lead form submissions (Meta-owned, same payload family).
 */
export function adaptInstagram(payload: Record<string, unknown>): NormalisedLead {
  const out = blank();
  const data = (payload.data ?? payload) as Record<string, unknown>;

  out.company = pick(data, ['ig_username', 'username', 'account_name']) || 'Instagram Lead';
  out.contact = pick(data, ['full_name', 'fullName', 'name']);
  out.contactEmail = pick(data, ['email', 'email_address']);
  out.contactPhone = pick(data, ['phone_number', 'phone', 'mobile_number']);
  out.service = pick(data, ['service_interest', 'serviceInterest', 'interested_in']);
  out.value = pickNum(data, ['budget', 'budget_inr', 'value']);
  out.meetingNotes = pick(data, ['message', 'comments', 'notes']);

  return out;
}

/**
 * LinkedIn Lead Gen Forms.
 */
export function adaptLinkedIn(payload: Record<string, unknown>): NormalisedLead {
  const out = blank();
  // LinkedIn wraps form fields inside formResponse → values[]
  const formResponses = (payload as Record<string, unknown>).formResponse as Record<string, unknown> | undefined;
  const values: Array<{ name: string; value: unknown }> = [];
  if (formResponses) {
    const raw = formResponses.values as Array<{ name: { value: string }; value: { stringValue: unknown } }> | undefined;
    if (raw) {
      for (const entry of raw) {
        values.push({
          name: entry.name?.value ?? '',
          value: entry.value?.stringValue ?? entry.value,
        });
      }
    }
  }

  const map: Record<string, string[]> = {
    company: ['companyName', 'company_name', 'organization'],
    contact: ['firstName', 'first_name', 'fullName', 'full_name'],
    contactEmail: ['email', 'eMail', 'emailAddress'],
    contactPhone: ['phoneNumber', 'phone_number', 'mobilePhone'],
    service: ['serviceInterest', 'service_interest', 'interest'],
    meetingNotes: ['message', 'comments', 'notes'],
  };

  const valueMap = Object.fromEntries(values.map((v) => [v.name, String(v.value ?? '')]));

  for (const [field, keys] of Object.entries(map)) {
    for (const k of keys) {
      if (valueMap[k]) {
        (out as unknown as Record<string, unknown>)[field] = valueMap[k];
        break;
      }
    }
  }

  out.company = out.company || 'LinkedIn Lead';
  out.status = 'New Lead';
  return out;
}

/**
 * Google Forms / Google Sheets webhook (e.g. via Zapier / Make).
 *
 * Expects a flat key-value object where keys are the form question titles.
 */
export function adaptGoogleForms(payload: Record<string, unknown>): NormalisedLead {
  const out = blank();
  const data = (payload.data ?? payload) as Record<string, unknown>;

  out.company = pick(data, ['company', 'company_name', 'organisation', 'organization', 'companyName']);
  out.contact = pick(data, ['full name', 'fullName', 'name', 'contact_person', 'contactPerson']);
  out.contactEmail = pick(data, ['email', 'email_address', 'emailAddress', 'e-mail']);
  out.contactPhone = pick(data, ['phone', 'phone_number', 'mobile', 'contact', 'phoneNumber']);
  out.service = pick(data, ['service_interest', 'serviceInterest', 'service', 'interested_in', 'product']);
  out.value = pickNum(data, ['budget', 'budget_inr', 'value', 'estimated_value', 'projectValue']);
  out.meetingNotes = pick(data, ['message', 'comments', 'notes', 'requirements', 'query']);

  return out;
}

/**
 * Generic / unknown platform.  Returns blank with source set.
 */
export function adaptOther(_payload: Record<string, unknown>): NormalisedLead {
  return blank();
}

export const ADAPTERS: Record<string, (payload: Record<string, unknown>) => NormalisedLead> = {
  facebook: adaptFacebook,
  instagram: adaptInstagram,
  linkedin: adaptLinkedIn,
  google_forms: adaptGoogleForms,
  other: adaptOther,
};
