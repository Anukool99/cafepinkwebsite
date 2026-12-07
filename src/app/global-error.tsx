"use client";

/**
 * Last-resort boundary for errors in the root layout. It intentionally uses
 * inline styles so it renders even if the stylesheet or fonts fail to load.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f8f5ef",
          color: "#33251f",
          fontFamily: "Georgia, 'Times New Roman', serif",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: "460px", textAlign: "center" }}>
          <p
            style={{
              fontSize: "10px",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              color: "#8b7665",
              fontFamily: "Arial, sans-serif",
            }}
          >
            Café Pink
          </p>
          <h1
            style={{
              fontSize: "clamp(2rem, 6vw, 3rem)",
              fontWeight: 400,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              margin: "16px 0",
            }}
          >
            We&apos;re having a moment.
          </h1>
          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.7,
              color: "#8b7665",
              fontFamily: "Arial, sans-serif",
            }}
          >
            The café site couldn&apos;t load. Please try again, or call us on +91 80
            4123 8890 to book a table.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "8px",
              border: 0,
              background: "#33251f",
              color: "#f8f5ef",
              padding: "14px 24px",
              fontSize: "10px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              cursor: "pointer",
              fontFamily: "Arial, sans-serif",
            }}
          >
            Try again
          </button>
          {error.digest && (
            <p
              style={{
                marginTop: "24px",
                fontSize: "9px",
                letterSpacing: "0.16em",
                color: "#b0a396",
                fontFamily: "Arial, sans-serif",
              }}
            >
              Reference {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
