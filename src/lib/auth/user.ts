import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/public-env";

export async function getOptionalUser() {
  if (!getSupabaseUrl() || !getSupabasePublishableKey()) {
    return null;
  }

  const supabase = await createClient();
  if (!supabase) {
    return null;
  }
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error?.message === "Auth session missing!") {
    return null;
  }
  if (error) {
    throw new Error(`Unable to verify your account: ${error.message}`);
  }
  if (!user) {
    return null;
  }

  return { supabase, user };
}

export async function requireUser() {
  const session = await getOptionalUser();
  if (!session) {
    redirect("/login");
  }

  return session;
}
