import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard } from "@/components/seo/brand-art";
import { getCourse } from "@/lib/courses";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A free NextNTech.org course";

/** Share image in the course's own color (also used by its lessons). */
export default async function CourseOpenGraphImage({ params }: { params: Promise<{ courseSlug: string }> }) {
  const { courseSlug } = await params;
  const course = await getCourse(courseSlug);
  const ready = course?.modules.filter((m) => m.lessons.length > 0).length ?? 0;
  return new ImageResponse(
    <OgCard
      accent={course?.color ?? "#2A4BAE"}
      eyebrow={course ? `Free course · ${course.modules.length} modules · ${ready} ready` : "Free course"}
      title={course?.title ?? "NextNTech.org"}
      subtitle={course?.summary ?? "Free, non-profit coding lessons for kids."}
    />,
    size,
  );
}
