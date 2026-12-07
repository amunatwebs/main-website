// Server only: imported by app/api/form-provider/route.ts, never by client components.
import { PROVIDERS, monthKey, pickProvider, type ProviderId, type UsageReport } from "./providers";

// Monthly submission counter per provider (server only).
//
// Storage, first match wins:
//   1. UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_URL + KV_REST_API_TOKEN) → Upstash Redis (free tier; also what
//      Vercel's "Redis / KV" marketplace integration sets up). Survives redeploys and is shared
//      by every serverless instance, so the count is accurate.
//   2. nothing set → in-memory. Fine for local dev; on Vercel it resets on cold starts, so the
//      count is only approximate. The provider's own "limit reached" error still triggers the
//      switch either way.
//
// Data: one Redis hash per month, e.g. forms:usage:2026-12 → { snapit: 37, "snapit:exhausted": 1 }.

const KEY_PREFIX = "forms:usage:";
const TTL_SECONDS = 60 * 60 * 24 * 40; // keep each month's hash ~40 days

type Hash = Record<string, number>;

// Accepts Upstash's own names and the KV_* names Vercel's Upstash integration may create.
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const persistent = !!(REDIS_URL && REDIS_TOKEN);

// In-memory fallback, kept on globalThis so dev hot-reloads don't reset it.
const mem = ((globalThis as { __formUsage?: Map<string, Hash> }).__formUsage ??= new Map());

async function redis(commands: (string | number)[][]) {
  const res = await fetch(`${REDIS_URL}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}: ${await res.text()}`);
  return (await res.json()) as { result?: unknown; error?: string }[];
}

async function readHash(key: string): Promise<Hash> {
  if (!persistent) return { ...(mem.get(key) ?? {}) };
  const [r] = await redis([["HGETALL", key]]);
  const flat = (r.result ?? []) as string[];
  const out: Hash = {};
  for (let i = 0; i < flat.length; i += 2) out[flat[i]] = Number(flat[i + 1]) || 0;
  return out;
}

async function bump(key: string, field: string, by: number | "set1") {
  if (!persistent) {
    const h = mem.get(key) ?? {};
    h[field] = by === "set1" ? 1 : (h[field] ?? 0) + by;
    mem.set(key, h);
    return;
  }
  const cmd = by === "set1" ? ["HSET", key, field, 1] : ["HINCRBY", key, field, by];
  await redis([cmd, ["EXPIRE", key, TTL_SECONDS]]);
}

/** Counter for this month + which provider should take the next enquiry. */
export async function getUsage(): Promise<UsageReport> {
  const month = monthKey();
  const h = await readHash(KEY_PREFIX + month);
  const providers = PROVIDERS.map((p) => {
    const used = h[p.id] ?? 0;
    const exhausted = (h[`${p.id}:exhausted`] ?? 0) > 0;
    return {
      id: p.id,
      name: p.name,
      used,
      limit: p.monthlyLimit,
      remaining: exhausted ? 0 : Math.max(0, p.monthlyLimit - used),
      exhausted,
    };
  });
  return { month, active: pickProvider(providers), providers, persistent };
}

/** One enquiry was delivered through `id`. */
export const recordSent = (id: ProviderId) => bump(KEY_PREFIX + monthKey(), id, 1);

/** `id` answered "limit reached": skip it for the rest of the month. */
export const recordLimitReached = (id: ProviderId) => bump(KEY_PREFIX + monthKey(), `${id}:exhausted`, "set1");
