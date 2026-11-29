const POST_LOGIN_PATHS = new Set([
  "/dashboard",
  "/guest-post",
  "/guest-post#guest-post-faq",
  "/author",
  "/contact"
]);

export function resolvePostLoginPath(path: string | null | undefined): string {
  return path && POST_LOGIN_PATHS.has(path) ? path : "/dashboard";
}
