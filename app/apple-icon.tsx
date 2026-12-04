import { ImageResponse } from "next/og";
import { StarSvg } from "@/components/seo/brand-art";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iPhone/iPad. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(160deg, #0E2258 0%, #16337F 100%)",
      }}
    >
      <StarSvg size={124} />
    </div>,
    size,
  );
}
