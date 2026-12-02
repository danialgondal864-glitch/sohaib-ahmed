"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserPostAuthLanding } from "@/lib/auth/landing";
import { requireUser } from "@/lib/auth/user";
import { getPreferredLandingDestination, isPreferredLanding } from "@/lib/auth/redirect";

export async function getAuthenticatedLanding(requestedPath: string | null): Promise<string> {
  const { supabase, user } = await requireUser();
  return getUserPostAuthLanding(supabase, user.id, requestedPath);
}

export async function logout() {
  const supabase = await createClient();
  if (!supabase) {
    redirect("/login");
  }
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(`Unable to sign out: ${error.message}`);
  }

  redirect("/");
}

export async function switchPreferredLanding(formData: FormData): Promise<never> {
  const preferredLanding = formData.get("preferred_landing");
  if (!isPreferredLanding(preferredLanding)) {
    throw new Error("Choose a valid account mode.");
  }

  const { supabase, user } = await requireUser();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("onboarding_completed_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to load your account mode: ${profileError.message}`);
  }
  if (!profile) {
    throw new Error("Your account profile is missing; the account mode could not be changed.");
  }

  const { data: updatedProfile, error: updateError } = await supabase
    .from("profiles")
    .update({
      preferred_landing: preferredLanding,
      onboarding_completed_at: profile.onboarding_completed_at ?? new Date().toISOString()
    })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (updateError) {
    throw new Error(`Unable to save your account mode: ${updateError.message}`);
  }
  if (!updatedProfile) {
    throw new Error("Your account mode was not saved; no profile row was updated.");
  }

  redirect(getPreferredLandingDestination(preferredLanding));
}
