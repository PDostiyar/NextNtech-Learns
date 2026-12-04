import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard } from "@/components/seo/brand-art";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "NextNTech.org — free, non-profit coding lessons for kids";

/** Default share image for every page (course pages override it with their own color). */
export default function OpenGraphImage() {
  return new ImageResponse(
    <OgCard
      eyebrow="A non-profit · free forever"
      title="What's next in technology — for you and your kids."
      subtitle="Front-end, back-end, full-stack, Python, mobile and careers. Start anywhere."
    />,
    size,
  );
}
