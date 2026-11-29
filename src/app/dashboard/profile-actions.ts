"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/user";
import { getSupabaseUrl } from "@/lib/supabase/public-env";

const AVATARS_BUCKET = "avatars";
const AVATAR_FILENAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

function isOwnAvatarPath(path: string, userId: string): boolean {
  const [ownerId, filename, ...remainingParts] = path.split("/");
  return ownerId === userId
    && remainingParts.length === 0
    && AVATAR_FILENAME_PATTERN.test(filename ?? "");
}

function getOptionalText(
  formData: FormData,
  key: string,
  maxLength: number
): string | null | undefined {
  const value = formData.get(key);
  if (typeof value !== "string") {
    return undefined;
  }
  const text = value.trim();
  if (text.length > maxLength) {
    return undefined;
  }
  return text || null;
}

function getOptionalWebUrl(formData: FormData, key: string): string | null | undefined {
  const value = formData.get(key);
  if (typeof value !== "string") {
    return undefined;
  }
  const text = value.trim();
  if (!text) {
    return null;
  }
  if (text.length > 2048) {
    return undefined;
  }
  try {
    const url = new URL(text);
    if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password) {
      return undefined;
    }
    return url.toString();
  } catch {
    return undefined;
  }
}

function getOwnAvatarPath(avatarUrl: string | null, userId: string): string | null {
  const supabaseUrl = getSupabaseUrl();
  if (!avatarUrl || !supabaseUrl) {
    return null;
  }

  try {
    const avatar = new URL(avatarUrl);
    const supabase = new URL(supabaseUrl);
    const objectPrefix = "/storage/v1/object/public/avatars/";
    if (avatar.origin !== supabase.origin || !avatar.pathname.startsWith(objectPrefix)) {
      return null;
    }
    const path = decodeURIComponent(avatar.pathname.slice(objectPrefix.length));
    return isOwnAvatarPath(path, userId) ? path : null;
  } catch {
    return null;
  }
}

export async function saveDashboardProfile(formData: FormData) {
  const { supabase, user } = await requireUser();
  const displayName = getOptionalText(formData, "display_name", 100);
  const bio = getOptionalText(formData, "bio", 1200);
  const websiteUrl = getOptionalWebUrl(formData, "website_url");
  const avatarPathValue = formData.get("avatar_path");

  if (
    typeof avatarPathValue !== "string" ||
    displayName === undefined ||
    bio === undefined ||
    websiteUrl === undefined
  ) {
    redirect("/dashboard?status=profile-invalid");
  }

  const avatarPath = avatarPathValue.trim();
  if (avatarPath && !isOwnAvatarPath(avatarPath, user.id)) {
    redirect("/dashboard?status=profile-invalid");
  }

  const { data: currentProfile, error: currentProfileError } = await supabase
    .from("profiles")
    .select("avatar_url")
    .eq("id", user.id)
    .maybeSingle();
  if (currentProfileError) {
    console.error("Unable to load the current dashboard profile.", currentProfileError.code);
    redirect("/dashboard?status=profile-failed");
  }

  const updateValues: {
    display_name: string | null;
    bio: string | null;
    website_url: string | null;
    avatar_url?: string;
  } = {
    display_name: displayName,
    bio,
    website_url: websiteUrl
  };
  if (avatarPath) {
    updateValues.avatar_url = supabase.storage
      .from(AVATARS_BUCKET)
      .getPublicUrl(avatarPath).data.publicUrl;
  }

  const { data: updatedProfile, error: updateError } = await supabase
    .from("profiles")
    .update(updateValues)
    .eq("id", user.id)
    .select("avatar_url")
    .maybeSingle();
  if (updateError || !updatedProfile) {
    if (avatarPath) {
      const { error: cleanupError } = await supabase.storage
        .from(AVATARS_BUCKET)
        .remove([avatarPath]);
      if (cleanupError) {
        console.error("Unable to clean up an unsaved dashboard avatar.", cleanupError.message);
      }
    }
    console.error("Unable to save the dashboard profile.", updateError?.code ?? "profile_missing");
    redirect("/dashboard?status=profile-failed");
  }

  const previousAvatarPath = getOwnAvatarPath(currentProfile?.avatar_url ?? null, user.id);
  if (avatarPath && previousAvatarPath && previousAvatarPath !== avatarPath) {
    const { error: removeError } = await supabase.storage
      .from(AVATARS_BUCKET)
      .remove([previousAvatarPath]);
    if (removeError) {
      console.error("Unable to remove the previous dashboard avatar.", removeError.message);
      revalidatePath("/dashboard");
      revalidatePath("/");
      redirect("/dashboard?status=profile-cleanup-failed");
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/");
  redirect("/dashboard?status=profile-saved");
}
