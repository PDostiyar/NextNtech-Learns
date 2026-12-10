import type { CSSProperties } from "react";

const INK = "#0E2258";

/** WCAG relative luminance of a #rrggbb color. */
export function luminance(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

/** WCAG contrast ratio between two #rrggbb colors. */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function darken(hex: string, amount: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * (1 - amount));
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/**
 * A filled-button pair for a course color that always meets WCAG AA (4.5:1):
 * light colors keep the brand color with ink text; others get white text,
 * darkening the fill only as much as needed (e.g. Mobile orange, Careers green).
 */
export function solidPair(hex: string): { bg: string; fg: string } {
  if (contrast(hex, INK) >= 4.5 && luminance(hex) > 0.3) return { bg: hex, fg: INK };
  let bg = hex.toUpperCase();
  for (let i = 1; contrast(bg, "#FFFFFF") < 4.5 && i <= 20; i++) bg = darken(hex, i * 0.03);
  return { bg, fg: "#FFFFFF" };
}

/** Text color to put ON a course color fill (see solidPair). */
export function textOn(hex: string) {
  return solidPair(hex).fg === INK ? "var(--color-ink)" : "#fff";
}

/**
 * CSS variables for a course-colored area:
 * --course (brand color: borders, tints, stars), --course-solid (accessible filled-button color)
 * and --on-course (text on that fill). Pair with the utilities in globals.css.
 */
export function courseStyle(hex: string): CSSProperties {
  const { bg } = solidPair(hex);
  return { "--course": hex, "--course-solid": bg, "--on-course": textOn(hex) } as CSSProperties;
}
