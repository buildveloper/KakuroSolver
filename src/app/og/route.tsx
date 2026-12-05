import { ImageResponse } from "next/og";

/**
 * Default social / structured-data image.
 *
 * Generated rather than committed so there is no binary asset to keep in sync
 * and every JSON-LD `image` URL is guaranteed to resolve.
 */
export const runtime = "edge";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          background: "#f5f2ea",
          color: "#1c1b18",
        }}
      >
        <div style={{ height: 12, width: 96, background: "#3f6f5f", borderRadius: 6 }} />
        <div style={{ marginTop: 32, fontSize: 76, fontWeight: 700, letterSpacing: -2 }}>
          Kakuro Solver
        </div>
        <div style={{ marginTop: 20, fontSize: 34, color: "#5d5a52", maxWidth: 900 }}>
          Solve any grid — and see every logical step behind the answer.
        </div>
        <div style={{ marginTop: 44, fontSize: 26, color: "#8a857a" }}>
          Free · No account needed · kakurosolver.com
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, immutable, max-age=31536000" },
    },
  );
}
