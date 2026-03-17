import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { rateLimitErrorPageHtml } from "@/lib/utils/error-pages";

/**
 * Simple in-memory rate limiter.
 * Uses fixed window: N requests per IP per window.
 * Note: In serverless/edge with multiple instances, each instance has its own store.
 * For production at scale, consider Upstash Redis (@upstash/ratelimit).
 */
const RATE_LIMIT_WINDOW_MS =
  (parseInt(process.env.RATE_LIMIT_WINDOW_SEC ?? "60", 10) || 60) * 1000;
const RATE_LIMIT_MAX_REQUESTS =
  parseInt(process.env.RATE_LIMIT_MAX_REQUESTS ?? "60", 10) || 60;

const store = new Map<
  string,
  { count: number; resetAt: number }
>();

/** Reset rate limit store. For testing only. */
export function resetRateLimitStoreForTesting(): void {
  store.clear();
}

export function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

/** Remove expired entries to prevent unbounded memory growth */
function cleanupExpiredEntries(now: number): void {
  for (const [key, entry] of store.entries()) {
    if (now >= entry.resetAt) {
      store.delete(key);
    }
  }
}

export function isRateLimited(ip: string): { limited: boolean; resetAt?: number } {
  const now = Date.now();
  const entry = store.get(ip);

  if (!entry) {
    store.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { limited: false };
  }

  if (now >= entry.resetAt) {
    cleanupExpiredEntries(now);
    store.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { limited: false };
  }

  entry.count += 1;
  const limited = entry.count > RATE_LIMIT_MAX_REQUESTS;
  return limited ? { limited: true, resetAt: entry.resetAt } : { limited: false };
}

/** Security headers applied to all responses */
function securityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return response;
}

export function proxy(request: NextRequest) {
  const ip = getClientIp(request);
  const { limited, resetAt } = isRateLimited(ip);

  if (limited) {
    const retryAfterSec =
      resetAt != null
        ? Math.max(1, Math.ceil((resetAt - Date.now()) / 1000))
        : 60;
    const pathname = request.nextUrl.pathname;
    const isApiRequest = pathname.startsWith("/api/");

    if (isApiRequest) {
      return new NextResponse(
        JSON.stringify({
          error: "Too many requests. Please try again later.",
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(retryAfterSec),
          },
        }
      );
    }

    // Page request: return HTML so user sees formatted message, not raw JSON
    return new NextResponse(rateLimitErrorPageHtml(), {
      status: 429,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Retry-After": String(retryAfterSec),
      },
    });
  }

  const response = NextResponse.next();
  return securityHeaders(response);
}

export const config = {
  matcher: [
    "/api/:path*",
    "/companies/:path*",
  ],
};
