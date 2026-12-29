"use client";

export interface AuthRedirectInput {
  onboardingCompleted?: boolean;
  nextPath?: string | null;
  redirectTo?: string | null;
  role?: string | null;
}

/**
 * Resolves the post-authentication destination path with open-redirect protection.
 */
export function resolvePostAuthPath({
  onboardingCompleted,
  nextPath,
  redirectTo,
  role,
}: AuthRedirectInput): string {
  if (onboardingCompleted === false) {
    return "/onboarding";
  }

  if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
    return nextPath;
  }

  if (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")) {
    return redirectTo;
  }

  if (role === "PLATFORM_ADMIN") return "/admin";
  if (role === "INSTITUTION_ADMIN") return "/institution";
  if (role === "MENTOR") return "/mentoring";
  return "/dashboard";
}

/**
 * Performs a full browser navigation so newly issued session cookies bypass stale RSC router caches.
 */
export function hardNavigateToPath(path: string): void {
  const safePath = path.startsWith("/") && !path.startsWith("//") ? path : "/dashboard";
  window.location.assign(new URL(safePath, window.location.origin).href);
}
