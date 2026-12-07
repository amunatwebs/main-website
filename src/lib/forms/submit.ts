// Browser side: send one enquiry through whichever provider has room this month.
//
//   1. Ask /api/form-provider which provider is active (SnapItForms until its limit, then Web3Forms).
//   2. POST the form to that provider directly from the browser.
//   3. Report the outcome back so the monthly counter stays accurate.
//   4. If the provider says its limit is used up, mark it and retry with the next one.
//
// A provider that is down or unreachable is skipped too (without marking it used up).
// If the counter API is down, the providers are simply tried in priority order.

import { HONEYPOTS, PROVIDERS, getProvider, isLimitError, type ProviderId, type SendResult, type UsageReport } from "./providers";

const API = "/api/form-provider";

/** Send `fields` to one provider. Same call for SnapItForms and Web3Forms. */
export async function sendToProvider(id: ProviderId, fields: FormData): Promise<SendResult> {
  const p = getProvider(id);
  const fd = new FormData();
  // Copy the fields, minus the other providers' honeypots (they'd show up as empty fields).
  fields.forEach((v, k) => (HONEYPOTS.includes(k as never) && k !== p.honeypot ? null : fd.append(k, v)));
  fd.set("access_key", p.accessKey);
  try {
    const res = await fetch(p.endpoint, { method: "POST", headers: { Accept: "application/json" }, body: fd });
    // SnapItForms errors: { success:false, error, code }; Web3Forms: { success, message }.
    const json = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string; message?: string; code?: string };
    if (res.ok && json.success !== false) return { ok: true };
    const error = json.error || json.message || json.code || `HTTP ${res.status}`;
    const limitReached = isLimitError(res.status, `${error} ${json.code ?? ""}`);
    return { ok: false, limitReached, retry: limitReached || res.status >= 500, error };
  } catch (e) {
    // Network error / CORS / provider unreachable: try the next one.
    return { ok: false, limitReached: false, retry: true, error: e instanceof Error ? e.message : String(e) };
  }
}

async function activeProvider(): Promise<ProviderId | null> {
  try {
    const res = await fetch(API, { cache: "no-store" });
    if (!res.ok) return null;
    return ((await res.json()) as UsageReport).active;
  } catch {
    return null;
  }
}

function report(provider: ProviderId, result: "sent" | "limit") {
  // keepalive: the report still goes out if the visitor closes the tab right after sending.
  return fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider, result }),
    keepalive: true,
  }).catch(() => {}); // counting is best-effort; never fail the enquiry because of it
}

/** Deliver an enquiry with automatic fallback. Resolves with the provider used; throws if none worked. */
export async function submitEnquiry(fields: FormData): Promise<ProviderId> {
  const first = (await activeProvider()) ?? PROVIDERS[0].id;
  // Active provider first, then the others in priority order.
  const order = [first, ...PROVIDERS.map((p) => p.id).filter((id) => id !== first)];

  let lastError = "No provider available";
  for (const id of order) {
    const r = await sendToProvider(id, fields);
    if (r.ok) {
      void report(id, "sent");
      return id;
    }
    lastError = `${getProvider(id).name}: ${r.error}`;
    if (r.limitReached) void report(id, "limit");
    if (!r.retry) break; // rejected the enquiry itself (e.g. bad key/input): don't resend elsewhere
  }
  throw new Error(lastError);
}
