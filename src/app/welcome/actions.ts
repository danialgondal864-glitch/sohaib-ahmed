"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/user";
import { resolvePostLoginPath } from "@/lib/auth/redirect";

export async function markOnboardingViewed() {
  const { supabase, user } = await requireUser();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("onboarding_completed_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to verify onboarding status: ${profileError.message}`);
  }
  if (!profile) {
    throw new Error("Your account profile is missing; the welcome visit could not be recorded.");
  }
  if (profile.onboarding_completed_at) {
    return;
  }

  const { error } = await supabase
    .from("profiles")
    .update({ onboarding_completed_at: new Date().toISOString() })
    .eq("id", user.id)
    .is("onboarding_completed_at", null);

  if (error) {
    throw new Error(`Unable to record the welcome page visit: ${error.message}`);
  }
}

export async function completeOnboarding(formData: FormData) {
  const { supabase, user } = await requireUser();
  const nextValue = formData.get("next");
  const nextPath = resolvePostLoginPath(typeof nextValue === "string" ? nextValue : null);
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("onboarding_completed_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to verify onboarding status: ${profileError.message}`);
  }
  if (!profile) {
    throw new Error("Your account profile is missing; onboarding could not be completed.");
  }

  if (!profile.onboarding_completed_at) {
    const { error } = await supabase
      .from("profiles")
      .update({ onboarding_completed_at: new Date().toISOString() })
      .eq("id", user.id)
      .is("onboarding_completed_at", null);

    if (error) {
      throw new Error(`Unable to save onboarding completion: ${error.message}`);
    }
  }

  redirect(nextPath);
}
