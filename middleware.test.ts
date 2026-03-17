import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import {
  proxy,
  getClientIp,
  isRateLimited,
  resetRateLimitStoreForTesting,
} from "./proxy";

// Use lower limit for faster 429 tests
vi.hoisted(() => {
  process.env.RATE_LIMIT_MAX_REQUESTS = "3";
  process.env.RATE_LIMIT_WINDOW_SEC = "60";
});

function request(url: string, headers?: Record<string, string>): NextRequest {
  return new NextRequest(url, { headers: headers ?? {} });
}

describe("getClientIp", () => {
  it("returns first IP from x-forwarded-for", () => {
    const req = request("http://localhost", {
      "x-forwarded-for": "192.168.1.1, 10.0.0.1",
    });
    expect(getClientIp(req)).toBe("192.168.1.1");
  });

  it("trims whitespace from first IP", () => {
    const req = request("http://localhost", {
      "x-forwarded-for": "  203.0.113.5  , proxy",
    });
    expect(getClientIp(req)).toBe("203.0.113.5");
  });

  it("returns x-real-ip when x-forwarded-for is missing", () => {
    const req = request("http://localhost", {
      "x-real-ip": "10.0.0.42",
    });
    expect(getClientIp(req)).toBe("10.0.0.42");
  });

  it("prefers x-forwarded-for over x-real-ip", () => {
    const req = request("http://localhost", {
      "x-forwarded-for": "1.2.3.4",
      "x-real-ip": "5.6.7.8",
    });
    expect(getClientIp(req)).toBe("1.2.3.4");
  });

  it("returns unknown when no IP headers present", () => {
    const req = request("http://localhost");
    expect(getClientIp(req)).toBe("unknown");
  });
});

describe("isRateLimited", () => {
  beforeEach(() => {
    resetRateLimitStoreForTesting();
  });

  it("returns limited: false for first request from new IP", () => {
    expect(isRateLimited("1.2.3.4")).toEqual({ limited: false });
  });

  it("returns limited: false until limit exceeded", () => {
    expect(isRateLimited("1.2.3.4")).toEqual({ limited: false });
    expect(isRateLimited("1.2.3.4")).toEqual({ limited: false });
    expect(isRateLimited("1.2.3.4")).toEqual({ limited: false });
  });

  it("returns limited: true with resetAt when limit exceeded", () => {
    isRateLimited("1.2.3.4");
    isRateLimited("1.2.3.4");
    isRateLimited("1.2.3.4");
    const result = isRateLimited("1.2.3.4");
    expect(result.limited).toBe(true);
    expect(result.resetAt).toBeDefined();
  });

  it("tracks each IP independently", () => {
    isRateLimited("1.2.3.4");
    isRateLimited("1.2.3.4");
    isRateLimited("1.2.3.4");
    expect(isRateLimited("1.2.3.4").limited).toBe(true);
    expect(isRateLimited("5.6.7.8")).toEqual({ limited: false });
  });

  it("resets after window expires", async () => {
    vi.useFakeTimers();
    isRateLimited("1.2.3.4");
    isRateLimited("1.2.3.4");
    isRateLimited("1.2.3.4");
    expect(isRateLimited("1.2.3.4").limited).toBe(true);

    vi.advanceTimersByTime(61_000);
    expect(isRateLimited("1.2.3.4")).toEqual({ limited: false });

    vi.useRealTimers();
  });
});

describe("proxy 429 behavior", () => {
  beforeEach(() => {
    resetRateLimitStoreForTesting();
  });

  it("returns 429 when rate limit exceeded with Retry-After from remaining window", async () => {
    vi.useFakeTimers();
    const url = "http://localhost/api/companies";
    const req = (h?: Record<string, string>) => request(url, h ?? {});

    // Exhaust limit (3 requests allowed, 4th triggers 429)
    proxy(req({ "x-forwarded-for": "10.0.0.1" }));
    proxy(req({ "x-forwarded-for": "10.0.0.1" }));
    proxy(req({ "x-forwarded-for": "10.0.0.1" }));
    const res = proxy(req({ "x-forwarded-for": "10.0.0.1" }));

    expect(res.status).toBe(429);
    expect(res.headers.get("Content-Type")).toBe("application/json");
    expect(res.headers.get("Retry-After")).toBe("60");

    const data = await res.json();
    expect(data.error).toBe("Too many requests. Please try again later.");

    vi.useRealTimers();
  });

  it("returns 429 as HTML for page requests (not raw JSON)", async () => {
    const url = "http://localhost/companies";
    const req = (h?: Record<string, string>) => request(url, h ?? {});

    proxy(req({ "x-forwarded-for": "10.0.0.4" }));
    proxy(req({ "x-forwarded-for": "10.0.0.4" }));
    proxy(req({ "x-forwarded-for": "10.0.0.4" }));
    const res = proxy(req({ "x-forwarded-for": "10.0.0.4" }));

    expect(res.status).toBe(429);
    expect(res.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    const html = await res.text();
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("Příliš mnoho požadavků");
    expect(html).toContain("Zkuste to prosím znovu později");
    expect(html).not.toContain('"error":"Too many requests');
  });

  it("returns 200 when under limit", () => {
    const res = proxy(
      request("http://localhost/api/companies", { "x-forwarded-for": "10.0.0.2" })
    );
    expect(res.status).toBe(200);
  });

  it("applies security headers on successful response", () => {
    const res = proxy(
      request("http://localhost/companies/123", { "x-forwarded-for": "10.0.0.3" })
    );
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(res.headers.get("X-Frame-Options")).toBe("DENY");
    expect(res.headers.get("X-XSS-Protection")).toBe("1; mode=block");
    expect(res.headers.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin"
    );
  });
});
