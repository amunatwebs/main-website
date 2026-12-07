// Form-delivery providers, shared by the browser (sending) and the API route (counting).
// Both accept the same multipart fields (access_key, name, email, message, …), so the contact form
// can use either one interchangeably. Order = priority: the first one with room left this month
// is used; when its free limit runs out, the next one takes over automatically.
//
// Access keys are public by design (they can only submit, not read). Monthly limits are the free
// plans' allowances; change them here if you upgrade a plan.

export const PROVIDERS = [
  {
    id: "snapit",
    name: "SnapItForms",
    endpoint: "https://api.snapitforms.com/submit",
    accessKey: "sf_7d61e1f3b937fb7813f40e48c02f81d0",
    honeypot: "_gotcha",
    monthlyLimit: 500,
  },
  {
    id: "web3forms",
    name: "Web3Forms",
    endpoint: "https://api.web3forms.com/submit",
    accessKey: "9150d186-d423-451c-b996-ee5631f58001",
    honeypot: "botcheck",
    monthlyLimit: 250,
  },
] as const;

export type Provider = (typeof PROVIDERS)[number];
export type ProviderId = Provider["id"];

export const isProviderId = (v: unknown): v is ProviderId => PROVIDERS.some((p) => p.id === v);
export const getProvider = (id: ProviderId) => PROVIDERS.find((p) => p.id === id)!;

/** Every honeypot field name, so the form can include all of them. */
export const HONEYPOTS = PROVIDERS.map((p) => p.honeypot);

/** Counter state for one provider in the current month. */
export type ProviderUsage = {
  id: ProviderId;
  name: string;
  used: number;
  limit: number;
  remaining: number;
  /** Provider itself answered "limit reached" this month, whatever the counter says. */
  exhausted: boolean;
};

export type UsageReport = {
  month: string; // "2026-12" (UTC); counters reset when it changes
  active: ProviderId; // the provider new enquiries should go to
  providers: ProviderUsage[];
  persistent: boolean; // false = in-memory counter (resets on redeploy / cold start)
};

/** Current month key in UTC, e.g. "2026-12". */
export const monthKey = (d = new Date()) => d.toISOString().slice(0, 7);

/** First provider with room left; if all are used up, still try the first (counters can drift). */
export function pickProvider(usage: Omit<ProviderUsage, "id" | "name" | "limit" | "remaining">[]): ProviderId {
  const i = usage.findIndex((u, k) => !u.exhausted && u.used < PROVIDERS[k].monthlyLimit);
  return PROVIDERS[i === -1 ? 0 : i].id;
}

/** Normalised answer from either provider. */
export type SendResult =
  | { ok: true }
  /** retry = worth trying the next provider (limit reached, network failure, provider outage). */
  | { ok: false; limitReached: boolean; retry: boolean; error: string };

/** True when a provider's error looks like "monthly quota used up". */
export function isLimitError(status: number, text: string) {
  return status === 429 || /limit|quota|exceed|upgrade/i.test(text);
}
