import "server-only";
import { createClient } from "@supabase/supabase-js";

// Privileged client: uses the service role key, which BYPASSES Row Level Security.
// "server-only" makes the build fail if this file is ever imported from client code.
// Never export this client to the browser and never log the key.

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Check .env.local.",
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
