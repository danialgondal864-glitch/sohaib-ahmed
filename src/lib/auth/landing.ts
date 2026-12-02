import { createClient } from "@/lib/supabase/server";
import { getSafePostLoginPath, resolveAuthenticatedLanding } from "@/lib/auth/redirect";

type ServerSupabaseClient = NonNullable<Awaited<ReturnType<typeof createClient>>>;

export async function getUserPostAuthLanding(
  supabase: ServerSupabaseClient,
  userId: string,
  requestedPath: string | null
): Promise<string> {
  const safePath = getSafePostLoginPath(requestedPath);
  if (safePath) {
    return safePath;
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("onboarding_completed_at, preferred_landing")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load your post-login destination: ${error.message}`);
  }
  if (!profile) {
    throw new Error("Your account profile is missing; a post-login destination cannot be resolved.");
  }

  return resolveAuthenticatedLanding(profile, null);
}
