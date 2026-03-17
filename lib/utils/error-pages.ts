import { RATE_LIMIT_USER_MESSAGE } from "./public-error";

/**
 * HTML for 429 rate limit error page.
 * Used by proxy when returning formatted response for page requests (not API).
 */
export function rateLimitErrorPageHtml(): string {
  return `<!DOCTYPE html>
<html lang="cs">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Příliš mnoho požadavků</title>
  <meta name="robots" content="noindex">
</head>
<body style="margin:0;font-family:system-ui,sans-serif;background:#18181b;color:#e4e4e7;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1rem;box-sizing:border-box">
  <div style="max-width:28rem;text-align:center">
    <p style="font-size:3rem;font-weight:600;color:#71717a;margin:0">429</p>
    <h1 style="font-size:1.25rem;font-weight:600;margin:1rem 0 0.5rem">Příliš mnoho požadavků</h1>
    <p style="color:#a1a1aa;margin:0;line-height:1.5">${RATE_LIMIT_USER_MESSAGE}</p>
    <a href="/companies" style="display:inline-block;margin-top:1.5rem;padding:0.5rem 1rem;background:#f4f4f5;color:#18181b;text-decoration:none;border-radius:0.375rem;font-size:0.875rem;font-weight:500">Zpět na seznam firem</a>
  </div>
</body>
</html>`;
}
