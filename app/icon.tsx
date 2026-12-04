import { ImageResponse } from "next/og";
import { StarSvg } from "@/components/seo/brand-art";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Browser-tab icon: the saffron Star8 on ink. */
export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0E2258",
        borderRadius: 14,
      }}
    >
      <StarSvg size={50} />
    </div>,
    size,
  );
}
