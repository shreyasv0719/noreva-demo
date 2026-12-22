import "server-only";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseAdminConfigured } from "./env";

/**
 * Service-role Supabase client for trusted server-side operations ONLY
 * (checkout order creation, Razorpay verification, webhooks, admin tasks).
 * NEVER import this module in any client component.
 */
export function createAdminSupabase() {
  if (!isSupabaseAdminConfigured()) {
    return null;
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

