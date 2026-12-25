import { ImageResponse } from "next/og";


// Drawn with shapes: the default OG font has no ₫ glyph.
export function appIcon(px: number) {
  const u = px / 32;
  const line = (w: number) => (
    <div style={{ width: w * u, height: 2 * u, borderRadius: u, background: "#000" }} />
  );
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000",
        }}
      >
        <div
          style={{
            width: 16 * u,
            height: 20 * u,
            borderRadius: 2.5 * u,
            background: "#fff",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 2.5 * u,
            padding: 3 * u,
          }}
        >
          {line(10)}
          {line(7)}
          {line(10)}
        </div>
      </div>
    ),
    { width: px, height: px },
  );
}
