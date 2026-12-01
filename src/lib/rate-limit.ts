import "server-only";
import { createHash } from "node:crypto";

// Rate limiting without extra services.
//
// Serverless functions don't share memory between invocations, so an in-memory
// counter would be useless on Vercel. Instead we store a salted hash of the
// caller's IP in leads.metadata and count recent rows. That works across every
// instance, needs no new table, and never stores the raw IP address.
//
// Limitation: only *accepted* submissions are counted, so it limits spam that
// reaches the database, not request floods. Production would add an edge
// rate limiter (Vercel Firewall or Upstash) in front of this.

export const RATE_LIMIT = { maxLeads: 5, windowMinutes: 10 } as const;
export const DUPLICATE_WINDOW_MINUTES = 10;

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT;
  if (!salt) {
    throw new Error("Missing IP_HASH_SALT. Add it to .env.local.");
  }
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export function minutesAgoIso(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}
