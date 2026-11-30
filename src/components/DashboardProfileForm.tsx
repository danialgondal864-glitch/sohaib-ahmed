"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { saveDashboardProfile } from "@/app/dashboard/profile-actions";
import { createClient } from "@/lib/supabase/client";

const AVATARS_BUCKET = "avatars";
const MAX_FILE_SIZE = 2 * 1024 * 1024;
const FILE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return initials || "SA";
}

export default function DashboardProfileForm({
  userId,
  displayName,
  bio,
  websiteUrl,
  avatarUrl
}: {
  userId: string;
  displayName: string;
  bio: string;
  websiteUrl: string;
  avatarUrl: string | null;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [avatarPath, setAvatarPath] = useState("");
  const [previewUrl, setPreviewUrl] = useState(avatarUrl ?? "");
  const [previewFailed, setPreviewFailed] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  async function uploadAvatar(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    setErrorMessage("");
    setStatusMessage("");

    if (!file) {
      return;
    }

    const extension = FILE_TYPES[file.type];
    if (!extension) {
      setErrorMessage("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage("Profile images must be 2 MB or smaller.");
      return;
    }
    if (!supabase) {
      setErrorMessage("Profile image uploads are unavailable because Supabase is not configured.");
      return;
    }

    setIsUploading(true);
    const objectPath = `${userId}/${crypto.randomUUID()}.${extension}`;
    try {
      const { error } = await supabase.storage.from(AVATARS_BUCKET).upload(objectPath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false
      });
      if (error) {
        setErrorMessage(`Unable to upload profile image: ${error.message}`);
        return;
      }

      if (avatarPath) {
        const { error: removeError } = await supabase.storage
          .from(AVATARS_BUCKET)
          .remove([avatarPath]);
        if (removeError) {
          setErrorMessage(`The new image uploaded, but an earlier unsaved upload could not be removed: ${removeError.message}`);
        }
      }

      const { data } = supabase.storage.from(AVATARS_BUCKET).getPublicUrl(objectPath);
      setAvatarPath(objectPath);
      setPreviewUrl(data.publicUrl);
      setPreviewFailed(false);
      setStatusMessage("Image uploaded. Save your profile to publish it.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? `Unable to upload profile image: ${error.message}`
          : "Unable to upload profile image because of an unexpected error."
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <form action={saveDashboardProfile} className="dashboard-profile-form">
      <input type="hidden" name="avatar_path" value={avatarPath} />
      <div className="dashboard-profile-avatar">
        {previewUrl && !previewFailed ? (
          <Image
            className="dashboard-avatar-preview"
            src={previewUrl}
            alt="Profile avatar preview"
            width={144}
            height={144}
            sizes="144px"
            onError={() => setPreviewFailed(true)}
          />
        ) : (
          <span className="dashboard-avatar-fallback" aria-label="Profile initials">
            {getInitials(displayName)}
          </span>
        )}
        <label className="dashboard-profile-upload">
          Change profile image
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={uploadAvatar}
            disabled={isUploading}
          />
          <span className="fine-print">JPEG, PNG, or WebP; maximum 2 MB.</span>
        </label>
      </div>
      <label>
        Display name
        <input
          name="display_name"
          type="text"
          maxLength={100}
          defaultValue={displayName}
          autoComplete="name"
        />
      </label>
      <label>
        Bio
        <textarea name="bio" maxLength={1200} rows={5} defaultValue={bio} />
      </label>
      <label>
        Website
        <input
          name="website_url"
          type="url"
          maxLength={2048}
          defaultValue={websiteUrl}
          autoComplete="url"
          placeholder="https://example.com"
        />
      </label>
      {errorMessage && <p className="error" role="alert">{errorMessage}</p>}
      {statusMessage && <p className="success" role="status">{statusMessage}</p>}
      <button className="button" type="submit" disabled={isUploading}>
        {isUploading ? "Uploading..." : "Save profile"}
      </button>
    </form>
  );
}
