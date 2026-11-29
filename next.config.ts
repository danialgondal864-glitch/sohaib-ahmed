import type { NextConfig } from "next";

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

if (supabaseUrl) {
  const supabase = new URL(supabaseUrl);
  const path = "/storage/v1/object/public/avatars/**";

  if (supabase.protocol === "https:") {
    remotePatterns.push({
      protocol: "https",
      hostname: supabase.hostname,
      pathname: path
    });
  } else if (supabase.protocol === "http:") {
    remotePatterns.push({
      protocol: "http",
      hostname: supabase.hostname,
      ...(supabase.port ? { port: supabase.port } : {}),
      pathname: path
    });
  }
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns
  }
};

export default nextConfig;
