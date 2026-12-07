import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** Shared editorial OG card: paper background, ink type, vermilion accent. */
export function ogImage({ kicker, title, subtitle }: { kicker: string; title: string; subtitle?: string }) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#F7F3EC",
        color: "#1F1C18",
        fontFamily: "serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontFamily: "sans-serif" }}>
        <span style={{ fontFamily: "serif", fontStyle: "italic", fontSize: 40 }}>Sport</span>
        <span style={{ display: "flex", alignItems: "center", fontSize: 44, fontWeight: 800, letterSpacing: -2 }}>
          4
          <svg width="30" height="32" viewBox="0 0 100 100" style={{ margin: "0 1px" }}>
            <circle cx="50" cy="50" r="50" fill="#D9481C" />
            <path d="M22 9C42 30 42 70 22 91M78 9C58 30 58 70 78 91" fill="none" stroke="#F7F3EC" strokeWidth="6.5" strokeLinecap="round" />
          </svg>
          4
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <span
          style={{
            fontSize: 28,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#C2410C",
            fontFamily: "sans-serif",
          }}
        >
          {kicker}
        </span>
        <span style={{ fontSize: title.length > 40 ? 64 : 88, lineHeight: 1.05, fontWeight: 700 }}>{title}</span>
        {subtitle && <span style={{ fontSize: 32, color: "#5B554C", fontFamily: "sans-serif" }}>{subtitle}</span>}
      </div>
      <div style={{ height: 12, width: 180, background: "#D9481C", borderRadius: 999, display: "flex" }} />
    </div>,
    ogSize,
  );
}
