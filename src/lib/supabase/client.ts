import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getMissingSupabasePublicEnvironmentVariables,
  getSupabasePublishableKey,
  getSupabaseUrl
} from "@/lib/supabase/public-env";

export function createClient(): SupabaseClient | null {
  const missingVariables = getMissingSupabasePublicEnvironmentVariables();
  if (missingVariables.length > 0) {
    console.error(`Supabase browser client unavailable. Missing environment variable names: ${missingVariables.join(", ")}.`);
    return null;
  }

  const supabaseUrl = getSupabaseUrl();
  const publishableKey = getSupabasePublishableKey();
  if (!supabaseUrl || !publishableKey) {
    return null;
  }

  return createBrowserClient(
    supabaseUrl,
    publishableKey
  );
}