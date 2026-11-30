import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Terminal } from "lucide-react";
import HeaderMenu from "@/components/HeaderMenu";
import { getOptionalUser } from "@/lib/auth/user";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/public-env";

export default async function Header() {
  let session: Awaited<ReturnType<typeof getOptionalUser>> = null;
  let displayName: string | null = null;
  let avatarUrl: string | null = null;
  let showBlogLink = false;

  try {
    session = await getOptionalUser();
  } catch (error) {
    unstable_rethrow(error);
    console.error(
      "Unable to load the header account; showing the logged-out navigation.",
      error instanceof Error ? error.message : "Unknown account lookup error."
    );
  }

  if (getSupabaseUrl() && getSupabasePublishableKey()) {
    try {
      const supabase = session?.supabase ?? await createClient();
      if (supabase) {
        const { count, error } = await supabase
          .from("posts")
          .select("id", { count: "exact", head: true })
          .eq("published", true)
          .eq("workflow_status", "published");
        if (!error) {
          showBlogLink = (count ?? 0) >= 3;
        }
      }
    } catch (error) {
      unstable_rethrow(error);
      console.error(
        "Unable to load the header publication link.",
        error instanceof Error ? error.message : "Unknown publication lookup error."
      );
    }
  }

  if (session) {
    try {
      const { data: profile, error } = await session.supabase
        .from("profiles")
        .select("display_name, full_name, avatar_url")
        .eq("id", session.user.id)
        .maybeSingle();

      if (error) {
        throw new Error(`Unable to load account display name: ${error.message}`);
      }

      const metadataName = typeof session.user.user_metadata?.full_name === "string"
        ? session.user.user_metadata.full_name.trim()
        : "";
      const emailName = session.user.email?.split("@")[0]?.trim() ?? "";
      displayName = [
        profile?.display_name,
        profile?.full_name,
        metadataName,
        emailName
      ].find((name) => typeof name === "string" && name.trim().length > 0)?.trim() ?? "Account";
      avatarUrl = profile?.avatar_url ?? null;
    } catch (error) {
      unstable_rethrow(error);
      console.error(
        "Unable to load header account details; showing the logged-out navigation.",
        error instanceof Error ? error.message : "Unknown profile lookup error."
      );
      session = null;
      displayName = null;
      avatarUrl = null;
    }
  }

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" href="/">
          <span className="brand-mark"><Terminal size={19} /></span>
          <span>SOHAIB<span className="accent">.</span></span>
        </Link>
        <HeaderMenu
          isAuthenticated={Boolean(session)}
          displayName={displayName}
          avatarUrl={avatarUrl}
          showBlogLink={showBlogLink}
        />
      </div>
    </header>
  );
}
