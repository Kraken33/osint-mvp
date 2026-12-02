"use client";

import { useEffect } from "react";
import { captureClientException } from "@/lib/analytics/track";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    const digest =
      typeof error === "object" &&
      error !== null &&
      "digest" in error &&
      typeof (error as { digest?: unknown }).digest === "string"
        ? (error as { digest: string }).digest
        : undefined;

    captureClientException(error, {
      boundary: "global_error",
      ...(digest ? { next_digest: digest } : {}),
    });
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8f6f2",
          color: "#1b1f2a",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "24px",
        }}
      >
        <div
          style={{
            maxWidth: "420px",
            width: "100%",
            background: "#ffffff",
            border: "1px solid #e4dfd5",
            borderRadius: "16px",
            padding: "28px",
            textAlign: "center",
            boxShadow: "0 10px 30px rgba(27,31,42,0.06)",
          }}
        >
          <h2 style={{ margin: "0 0 10px", fontSize: "20px", fontWeight: 700 }}>
            Something went wrong
          </h2>
          <p
            style={{
              margin: "0 0 20px",
              fontSize: "14px",
              lineHeight: 1.5,
              color: "#575d6b",
            }}
          >
            An unexpected error occurred and has been reported automatically.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              background: "#1c2541",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              padding: "10px 18px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
