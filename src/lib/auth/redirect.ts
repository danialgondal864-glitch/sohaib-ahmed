import { CONTACT_SERVICES } from "@/lib/contact-services";

const POST_LOGIN_PATHS = new Set([
  "/",
  "/dashboard",
  "/guest-post",
  "/guest-post#guest-post-faq",
  "/author",
  "/contact"
]);

const SERVICE_CONTACT_PATHS = new Set(
  CONTACT_SERVICES.map((service) => `/contact?service=${service.slug}`)
);

export type PreferredLanding = "author" | "hire" | "explore";

type OnboardingProfile = {
  onboarding_completed_at: string | null;
  preferred_landing: string | null;
};

export function isPreferredLanding(value: unknown): value is PreferredLanding {
  return value === "author" || value === "hire" || value === "explore";
}

export function getPreferredLandingDestination(value: unknown): string {
  if (value === "author") {
    return "/author";
  }
  if (value === "hire" || value === "explore") {
    return "/";
  }
  return "/dashboard";
}

export function getSafePostLoginPath(path: string | null | undefined): string | null {
  if (!path) {
    return null;
  }
  if (POST_LOGIN_PATHS.has(path) || SERVICE_CONTACT_PATHS.has(path)) {
    return path;
  }
  return null;
}

export function resolveAuthenticatedLanding(
  profile: OnboardingProfile | null,
  requestedPath: string | null | undefined
): string {
  const safePath = getSafePostLoginPath(requestedPath);
  if (safePath) {
    return safePath;
  }
  if (!profile?.onboarding_completed_at) {
    return "/welcome";
  }
  return getPreferredLandingDestination(profile.preferred_landing);
}
