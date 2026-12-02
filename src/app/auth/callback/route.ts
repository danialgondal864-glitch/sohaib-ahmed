import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/public-env";
import { getUserPostAuthLanding } from "@/lib/auth/landing";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const requestedDestination = request.nextUrl.searchParams.get("next");

  if (code) {
    if (!getSupabaseUrl() || !getSupabasePublishableKey()) {
      return NextResponse.redirect(new URL("/login?error=auth-callback", request.url));
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.redirect(new URL("/login?error=auth-callback", request.url));
    }
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      if (requestedDestination === "/update-password") {
        return NextResponse.redirect(new URL("/update-password", request.url));
      }

      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        throw new Error(`Unable to verify the confirmed account: ${userError.message}`);
      }
      if (!user) {
        return NextResponse.redirect(new URL("/login?error=auth-callback", request.url));
      }

      const destination = await getUserPostAuthLanding(supabase, user.id, requestedDestination);
      return NextResponse.redirect(new URL(destination, request.url));
    }
  }

  return NextResponse.redirect(new URL("/login?error=auth-callback", request.url));
}
