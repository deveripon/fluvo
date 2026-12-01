import type { AppSession } from "@/lib/session";

/**
 * The seed-data API needs to know who is signed in, but it is imported by client code too, so it
 * cannot read cookies itself. The server registers a reader at start-up (session.server.ts); in
 * the browser, or outside a request, there is no session and the demo student is used.
 */
type Reader = () => Promise<AppSession | null>;
const KEY = "__plusmcqSessionReader";

export function registerSessionReader(reader: Reader) {
  (globalThis as Record<string, unknown>)[KEY] = reader;
}

export async function currentSession(): Promise<AppSession | null> {
  const reader = (globalThis as Record<string, unknown>)[KEY] as Reader | undefined;
  if (!reader) return null;
  try {
    return await reader();
  } catch {
    return null;
  }
}
