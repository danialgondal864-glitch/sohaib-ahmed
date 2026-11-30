import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/public-env";

function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  return configuredUrl ? configuredUrl.replace(/\/+$/, "") : "https://sohaib-ahmed-five.vercel.app";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const routes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/projects`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.6 }
  ];

  if (!getSupabaseUrl() || !getSupabasePublishableKey()) {
    return routes;
  }

  const supabase = await createClient();
  if (!supabase) {
    return routes;
  }
  const [{ data: posts, error: postsError }, { data: authors, error: authorsError }, { count: postCount }] = await Promise.all([
    supabase.from("posts")
      .select("slug, updated_at")
      .eq("published", true)
      .eq("workflow_status", "published"),
    supabase.from("author_profiles").select("author_slug"),
    supabase.from("posts")
      .select("id", { count: "exact", head: true })
      .eq("published", true)
      .eq("workflow_status", "published")
  ]);
  if (postsError) {
    throw new Error(`Unable to load public publications for the sitemap: ${postsError.message}`);
  }
  if (authorsError) {
    throw new Error(`Unable to load public authors for the sitemap: ${authorsError.message}`);
  }

  if ((postCount ?? 0) >= 3) {
    routes.push({ url: `${siteUrl}/blogs`, changeFrequency: "daily", priority: 0.9 });
  }

  for (const post of posts ?? []) {
    routes.push({
      url: `${siteUrl}/blogs/${post.slug}`,
      lastModified: post.updated_at,
      changeFrequency: "monthly",
      priority: 0.7
    });
  }
  for (const author of authors ?? []) {
    routes.push({
      url: `${siteUrl}/authors/${author.author_slug}`,
      changeFrequency: "monthly",
      priority: 0.5
    });
  }

  return routes;
}
