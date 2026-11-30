import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ArticleCard from "@/components/ArticleCard";
import DashboardProfileForm from "@/components/DashboardProfileForm";
import type { PostCardData } from "@/lib/posts";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/public-env";
import { logout } from "@/app/auth/actions";

const PROFILE_STATUS_MESSAGES: Record<string, string> = {
  "profile-saved": "Your profile was saved.",
  "profile-invalid": "Check the profile fields and try again.",
  "profile-failed": "Your profile could not be saved. Please try again.",
  "profile-cleanup-failed": "Your profile was saved, but the previous avatar could not be removed."
};

export default async function Dashboard({
  searchParams
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  if (!getSupabaseUrl() || !getSupabasePublishableKey()) {
    redirect("/login");
  }

  const supabase = await createClient();
  if (!supabase) {
    redirect("/login");
  }
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error?.message === "Auth session missing!") {
    redirect("/login");
  }
  if (error) {
    throw new Error(`Unable to verify your account: ${error.message}`);
  }
  if (!user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, display_name, full_name, bio, website_url, avatar_url")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    throw new Error(`Unable to verify your account role: ${profileError.message}`);
  }
  const isAdmin = profile?.role === "admin";

  const { data: bookmarks, error: bookmarksError } = await supabase
    .from("bookmarks")
    .select("post_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const migrationMissing =
    bookmarksError?.code === "PGRST205" || bookmarksError?.code === "42P01";
  if (bookmarksError && !migrationMissing) {
    throw new Error(`Unable to load saved articles: ${bookmarksError.message}`);
  }

  const postIds = (bookmarks ?? []).map((bookmark) => bookmark.post_id);
  let savedPosts: PostCardData[] = [];

  if (postIds.length > 0) {
    const { data: posts, error: postsError } = await supabase
      .from("posts")
      .select("id, title, slug, category, excerpt, read_time, created_at")
      .in("id", postIds)
      .eq("published", true);

    if (postsError) {
      throw new Error(`Unable to load saved articles: ${postsError.message}`);
    }

    const postsById = new Map<string, PostCardData>();
    for (const post of posts ?? []) {
      postsById.set(post.id, post);
    }
    savedPosts = postIds.flatMap((id) => {
      const post = postsById.get(id);
      return post ? [post] : [];
    });
  }

  const profileDisplayName = [
    profile?.display_name,
    profile?.full_name,
    user.user_metadata?.full_name,
    user.email?.split("@")[0]
  ].find((name) => typeof name === "string" && name.trim().length > 0)?.trim() ?? "";
  const displayName = profileDisplayName || "there";

  return (
    <div className="page-shell container">
      <div className="page-intro">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1>Welcome, <span className="gradient-text">{displayName}.</span></h1>
        <p>{user.email}</p>
        <Link className="button button-ghost" href="/author">Open author studio</Link>
        {isAdmin && (
          <Link className="button" href="/admin">Open admin dashboard</Link>
        )}
      </div>
      <section className="panel dashboard-profile-panel" aria-labelledby="profile-heading">
        <div>
          <p className="eyebrow">YOUR PROFILE</p>
          <h2 id="profile-heading">Profile details</h2>
        </div>
        {status && PROFILE_STATUS_MESSAGES[status] && (
          <p className={status === "profile-saved" ? "success" : "error"} role={status === "profile-saved" ? "status" : "alert"}>
            {PROFILE_STATUS_MESSAGES[status]}
          </p>
        )}
        <DashboardProfileForm
          userId={user.id}
          displayName={profileDisplayName}
          bio={profile?.bio ?? ""}
          websiteUrl={profile?.website_url ?? ""}
          avatarUrl={profile?.avatar_url ?? null}
        />
      </section>
      <section className="section-inner" id="saved-articles">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR LIBRARY</p>
            <h2>Saved articles</h2>
          </div>
        </div>
        {migrationMissing ? (
          <div className="panel">
            <p>Saved articles are not configured yet. Please check back later.</p>
          </div>
        ) : savedPosts.length > 0 ? (
          <div className="article-grid">
            {savedPosts.map((post) => <ArticleCard key={post.id} post={post} />)}
          </div>
        ) : (
          <div className="empty-research">
            <h3>No saved articles yet.</h3>
            <p>Bookmark a published article to keep it in your library.</p>
            <Link className="text-link" href="/blogs">Explore research</Link>
          </div>
        )}
      </section>
      <div className="panel">
        <h2>Your portfolio account</h2>
        <p>You&apos;re signed in. Your saved articles are private to your account.</p>
        <form action={logout}>
          <button className="button button-ghost" type="submit">Log out</button>
        </form>
      </div>
    </div>
  );
}
