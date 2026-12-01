import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { leadSchema } from "@/lib/validation";
import {
  DUPLICATE_WINDOW_MINUTES,
  RATE_LIMIT,
  getClientIp,
  hashIp,
  minutesAgoIso,
} from "@/lib/rate-limit";

// POST /api/leads: the only way a visitor can create a lead.
// Order matters: cheap checks first, database work last.
//   1. parse JSON            2. honeypot            3. zod validation
//   4. rate limit            5. duplicate check     6. insert (service role)

const MAX_BODY_BYTES = 20_000;

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  // 1. Parse (and cap the size of) the body.
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json({ ok: false, message: "Request too large." }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, message: "Invalid request." }, 400);
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return json({ ok: false, message: "Invalid request." }, 400);
  }
  const input = body as Record<string, unknown>;

  // 2. Honeypot: real people never see or fill the hidden "hp_check" field.
  //    Pretend it worked so bots learn nothing, but store nothing.
  //    Log it (no personal data) so a discarded lead is never invisible.
  if (typeof input.hp_check === "string" && input.hp_check.trim() !== "") {
    console.warn("[POST /api/leads] honeypot filled; submission discarded");
    return json({ ok: true }, 201);
  }

  // 3. Validate on the server. Never trust the browser's validation.
  const parsed = leadSchema.safeParse(input);
  if (!parsed.success) {
    return json(
      {
        ok: false,
        message: "Please fix the highlighted fields.",
        errors: z.flattenError(parsed.error).fieldErrors,
      },
      400,
    );
  }
  const lead = parsed.data;

  try {
    const supabase = createAdminClient();
    const ipHash = hashIp(getClientIp(request));

    // 4. Rate limit: too many recent leads from the same (hashed) IP.
    const { count: recentFromIp, error: rateError } = await supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("is_demo", false)
      .eq("metadata->>ip_hash", ipHash)
      .gte("created_at", minutesAgoIso(RATE_LIMIT.windowMinutes));

    if (rateError) throw rateError;
    if ((recentFromIp ?? 0) >= RATE_LIMIT.maxLeads) {
      return json(
        { ok: false, message: "Too many enquiries. Please try again in a few minutes." },
        429,
      );
    }

    // 5. Duplicate check: same email + same message recently (double-click,
    //    refresh and resubmit). Report success without creating a second row,
    //    so the owner and customer are not emailed twice.
    const { count: duplicates, error: dupError } = await supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("is_demo", false)
      .eq("email", lead.email)
      .eq("message", lead.message)
      .gte("created_at", minutesAgoIso(DUPLICATE_WINDOW_MINUTES));

    if (dupError) throw dupError;
    if ((duplicates ?? 0) > 0) {
      return json({ ok: true, duplicate: true }, 200);
    }

    // 6. Insert. Service role bypasses RLS; the anon key can never do this.
    const { error: insertError } = await supabase.from("leads").insert({
      name: lead.name,
      email: lead.email,
      phone: lead.phone ?? null,
      company: lead.company ?? null,
      service_interest: lead.service_interest ?? null,
      message: lead.message,
      source: "website",
      is_demo: false,
      consent_given: true,
      consent_at: new Date().toISOString(),
      metadata: {
        ip_hash: ipHash,
        user_agent: (request.headers.get("user-agent") ?? "").slice(0, 200),
      },
    });

    if (insertError) {
      // 23514 = a database CHECK constraint rejected the data.
      if (insertError.code === "23514") {
        return json({ ok: false, message: "Some details were not accepted." }, 400);
      }
      throw insertError;
    }

    return json({ ok: true }, 201);
  } catch (error) {
    // Log details on the server only. The visitor gets a generic message so we
    // never leak table names, keys or SQL errors.
    console.error("[POST /api/leads] failed:", error);
    return json(
      { ok: false, message: "Something went wrong on our side. Please try again shortly." },
      500,
    );
  }
}
