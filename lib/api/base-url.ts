/**
 * Returns the base URL for API requests.
 * On the client, uses the current origin (relative URLs work but we use absolute for consistency).
 * On the server, uses NEXT_PUBLIC_APP_URL, VERCEL_URL, or localhost fallback.
 */
export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL ?? process.env.VERCEL_URL;
  if (fromEnv) {
    return fromEnv.startsWith("http") ? fromEnv : `https://${fromEnv}`;
  }
  return "http://localhost:3000";
}
