/**
 * Next.js instrumentation – runs on Node.js server startup.
 * Preloads codebooks from ČSÚ so they are available on first request.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { initCiselniky } = await import(
      "./lib/data/ciselniky"
    );
    await initCiselniky();
  }
}
