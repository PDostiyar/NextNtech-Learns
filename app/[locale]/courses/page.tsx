import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CourseExplorer, type ExplorerCourse } from "@/components/courses/CourseExplorer";
import { Star8 } from "@/components/ui/Star8";
import type { Locale } from "@/i18n/routing";
import { getCourses } from "@/lib/courses";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "common" });
  const tc = await getTranslations({ locale, namespace: "catalog" });
  return pageMetadata({
    locale,
    path: "/courses",
    title: t("allCourses"),
    description: tc("metaDescription"),
  });
}

export default async function CoursesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("catalog");
  const courses = await getCourses();

  // Only plain, serializable fields go to the client component.
  const items: ExplorerCourse[] = courses.map((c) => ({
    id: c.id,
    key: c.key,
    slug: c.slug,
    title: c.title,
    summary: c.summary,
    emoji: c.emoji,
    color: c.color,
    moduleTitles: c.modules.map((m) => m.title),
    readyModules: c.readyModules,
  }));

  return (
    <div className="bg-dots">
      <div className="mx-auto max-w-6xl px-4.5 pt-12 pb-16">
        <header className="mx-auto mb-8 max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 text-[13px] font-extrabold tracking-[0.18em] text-lapis uppercase">
            <Star8 size={14} />
            {t("eyebrow")}
          </p>
          <h1 className="mt-3 text-[clamp(30px,5.5vw,48px)] leading-[1.1] font-extrabold text-ink">
            {t("title")}
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed">{t("sub")}</p>
        </header>

        <CourseExplorer courses={items} />
      </div>
    </div>
  );
}
