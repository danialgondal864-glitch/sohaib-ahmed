import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/public-env";
import { resolvePostLoginPath } from "@/lib/auth/redirect";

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

      const welcomeUrl = new URL("/welcome", request.url);
      welcomeUrl.searchParams.set("next", resolvePostLoginPath(requestedDestination));
      return NextResponse.redirect(welcomeUrl);
    }
  }

  return NextResponse.redirect(new URL("/login?error=auth-callback", request.url));
}
