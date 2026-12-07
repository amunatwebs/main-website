import { connection } from "next/server";
import { isProviderId } from "@/lib/forms/providers";
import { getUsage, recordLimitReached, recordSent } from "@/lib/forms/usage-store";

// GET  /api/form-provider → this month's counter for every provider + which one to use now.
//                            Open it in the browser to see how much of each free limit is left.
// POST /api/form-provider { provider, result: "sent" | "limit" } → the browser reports how a
//                            submission went, so the counter (and the automatic switch) stay right.
//
// The enquiry itself is sent from the browser straight to the provider: Web3Forms' free plan
// rejects server-side submissions, so this route only does the bookkeeping.

export async function GET() {
  await connection(); // always run at request time, never prerendered at build
  try {
    return Response.json(await getUsage(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[form-provider] usage read failed", error);
    return Response.json({ error: "Usage unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  await connection();
  let body: { provider?: unknown; result?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const { provider, result } = body;
  if (!isProviderId(provider) || (result !== "sent" && result !== "limit")) {
    return Response.json({ ok: false, error: "Expected { provider, result: 'sent' | 'limit' }" }, { status: 400 });
  }
  try {
    await (result === "sent" ? recordSent(provider) : recordLimitReached(provider));
    return Response.json({ ok: true, ...(await getUsage()) });
  } catch (error) {
    console.error("[form-provider] usage write failed", error);
    return Response.json({ ok: false, error: "Usage unavailable" }, { status: 503 });
  }
}
