"use client";

import { useEffect } from "react";
import { report } from "@/lib/telemetry";

/**
 * Last resort when the root layout itself fails. It renders its own document without the
 * app's CSS, so it is styled inline and says everything in both languages.
 */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    report({ kind: "error", message: error.message, stack: error.stack, digest: error.digest, path: location.pathname });
  }, [error]);
  return (
    <html lang="bn">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", fontFamily: "system-ui, 'Noto Sans Bengali', sans-serif", background: "#f4f7f3", color: "#0e1c17", padding: 16 }}>
        <title>Fluvoc</title>
        <main style={{ maxWidth: 360, textAlign: "center" }}>
          <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>কিছু একটা সমস্যা হয়েছে</h1>
          <p style={{ margin: "0 0 4px", color: "#5b655f" }}>Something went wrong. Your progress is saved on this phone.</p>
          {error.digest && <p style={{ fontFamily: "monospace", fontSize: 12, color: "#5b655f" }}>{error.digest}</p>}
          <button type="button" onClick={() => retry()} style={{ marginTop: 16, height: 48, padding: "0 20px", borderRadius: 14, border: 0, background: "#0b7a55", color: "white", fontSize: 16, fontWeight: 600 }}>
            আবার চেষ্টা করো · Try again
          </button>
        </main>
      </body>
    </html>
  );
}
