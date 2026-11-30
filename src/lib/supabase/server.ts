import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  getMissingSupabasePublicEnvironmentVariables,
  getSupabasePublishableKey,
  getSupabaseUrl
} from "@/lib/supabase/public-env";

export async function createClient(): Promise<SupabaseClient | null> {
  const missingVariables = getMissingSupabasePublicEnvironmentVariables();
  if (missingVariables.length > 0) {
    console.error(`Supabase server client unavailable. Missing environment variable names: ${missingVariables.join(", ")}.`);
    return null;
  }

  const supabaseUrl = getSupabaseUrl();
  const publishableKey = getSupabasePublishableKey();
  if (!supabaseUrl || !publishableKey) {
    return null;
  }

  const cookieStore = await cookies();
  const cookieMethods: CookieMethodsServer = {
    getAll() {
      return cookieStore.getAll();
    },
    setAll(cookiesToSet) {
      try {
        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
      } catch {
        // Server Components cannot write refreshed cookies; middleware handles token refresh.
      }
    }
  };

  return createServerClient(
    supabaseUrl,
    publishableKey,
    { cookies: cookieMethods }
  );
}