import { STAR8_POINTS } from "@/components/ui/Star8";

/** Star8 mark as plain SVG for next/og image generation (no CSS classes). */
export function StarSvg({ size, color = "#F5A524" }: { size: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <polygon points={STAR8_POINTS} fill={color} />
    </svg>
  );
}

export const OG_SIZE = { width: 1200, height: 630 };

/** Mix two #rrggbb colors (weight = share of `a`). */
function mix(a: string, b: string, weight: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * weight + ((pb >> s) & 255) * (1 - weight));
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

/**
 * 1200×630 social-share card. English text only: the built-in OG font has no Arabic-script glyphs.
 * `accent` tints the background (a course color); omit it for the site-wide card.
 */
export function OgCard({
  eyebrow,
  title,
  subtitle,
  accent,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  accent?: string;
}) {
  const background = accent
    ? `linear-gradient(150deg, ${mix(accent, "#0E2258", 0.7)} 0%, ${mix(accent, "#0E2258", 0.38)} 100%)`
    : "linear-gradient(160deg, #0E2258 0%, #16337F 70%)";
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background,
        color: "#fff",
        position: "relative",
      }}
    >
      <div style={{ position: "absolute", right: -60, top: -60, display: "flex", opacity: 0.14 }}>
        <StarSvg size={380} color="#fff" />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <StarSvg size={60} />
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>
          <span>NextN</span>
          <span style={{ color: "#F5A524" }}>Tech</span>
          <span style={{ color: "#2EC4B6" }}>.org</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", maxWidth: 940 }}>
        <div
          style={{
            display: "flex",
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: accent ? "#fff" : "#F5A524",
            opacity: accent ? 0.85 : 1,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 34 ? 64 : 76,
            fontWeight: 800,
            lineHeight: 1.08,
            marginTop: 14,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 30, lineHeight: 1.4, marginTop: 18, opacity: 0.9 }}>
          {subtitle}
        </div>
      </div>
      <div style={{ display: "flex", gap: 14, fontSize: 24, fontWeight: 700 }}>
        {["Free forever", "No ads", "English · Dari · Pashto"].map((chip) => (
          <div
            key={chip}
            style={{
              display: "flex",
              padding: "8px 20px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.28)",
            }}
          >
            {chip}
          </div>
        ))}
      </div>
    </div>
  );
}
