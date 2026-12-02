"use server";

import { redirect } from "next/navigation";
import { getContactService } from "@/lib/contact-services";
import { getPreferredLandingDestination, isPreferredLanding, type PreferredLanding } from "@/lib/auth/redirect";
import { requireUser } from "@/lib/auth/user";
import type { createClient } from "@/lib/supabase/server";

type ServerSupabaseClient = NonNullable<Awaited<ReturnType<typeof createClient>>>;

async function saveOnboarding(
  supabase: ServerSupabaseClient,
  userId: string,
  preferredLanding?: PreferredLanding
): Promise<void> {
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("onboarding_completed_at")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to load onboarding status: ${profileError.message}`);
  }
  if (!profile) {
    throw new Error("Your account profile is missing; onboarding could not be saved.");
  }

  const update = {
    onboarding_completed_at: profile.onboarding_completed_at ?? new Date().toISOString(),
    ...(preferredLanding ? { preferred_landing: preferredLanding } : {})
  };
  const { data: updatedProfile, error: updateError } = await supabase
    .from("profiles")
    .update(update)
    .eq("id", userId)
    .select("id")
    .maybeSingle();

  if (updateError) {
    throw new Error(`Unable to save onboarding: ${updateError.message}`);
  }
  if (!updatedProfile) {
    throw new Error("Onboarding was not saved; no profile row was updated.");
  }
}

export async function chooseWelcomeIntent(formData: FormData): Promise<never> {
  const landingValue = formData.get("preferred_landing");
  if (!isPreferredLanding(landingValue)) {
    throw new Error("Choose a valid welcome option.");
  }

  let destination = getPreferredLandingDestination(landingValue);
  if (landingValue === "hire") {
    const service = getContactService(formData.get("service"));
    if (!service) {
      throw new Error("Choose a valid service inquiry.");
    }
    destination = `/contact?service=${service.slug}`;
  }

  const { supabase, user } = await requireUser();
  await saveOnboarding(supabase, user.id, landingValue);
  redirect(destination);
}

export async function skipWelcome(): Promise<never> {
  const { supabase, user } = await requireUser();
  await saveOnboarding(supabase, user.id);
  redirect("/dashboard");
}
