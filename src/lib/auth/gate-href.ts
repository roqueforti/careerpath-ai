/**
 * Helper to gate protected application destinations behind /login
 * when the visitor is not yet authenticated on public pages.
 */
export function buildLoginGateHref(targetPath: string): string {
  const safeTarget =
    targetPath.startsWith("/") && !targetPath.startsWith("//")
      ? targetPath
      : "/dashboard";
  return `/login?error=unauthorized&next=${encodeURIComponent(safeTarget)}`;
}

export function guardProtectedHref(
  targetPath: string,
  isAuthenticated: boolean
): string {
  if (isAuthenticated) {
    return targetPath;
  }
  return buildLoginGateHref(targetPath);
}
