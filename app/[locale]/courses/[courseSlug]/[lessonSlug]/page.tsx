import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { LessonBody } from "@/components/lesson/LessonBody";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { En } from "@/components/ui/En";
import { ArrowBackIcon, ArrowForwardIcon, BookIcon, ClockIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { courseStyle } from "@/lib/course-style";
import { getCourseLessons, getLesson } from "@/lib/courses";
import { lessonPlainText, readMinutes } from "@/lib/lesson-blocks";
import { localeUrl, pageMetadata, SITE_NAME, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale; courseSlug: string; lessonSlug: string }> };

/** First ~155 characters of the lesson text, cut at a word boundary — a real, specific meta description. */
function excerpt(text: string, max = 155) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, clean.lastIndexOf(" ", max - 1))}…`;
}

// ISR: rendered on first visit, then cached (revalidate is set in the locale layout).
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, courseSlug, lessonSlug } = await params;
  const lesson = await getLesson(courseSlug, lessonSlug);
  if (!lesson) return {};
  const t = await getTranslations({ locale, namespace: "lesson" });
  const text = lessonPlainText(lesson.body);
  return pageMetadata({
    locale,
    path: `/courses/${courseSlug}/${lessonSlug}`,
    title: `${lesson.title} · ${lesson.module.course.title}`,
    description: text ? excerpt(text) : t("metaDescription", { course: lesson.module.course.title }),
    type: "article",
    image: `/courses/${courseSlug}`,
  });
}

// Phase 1: read-only lesson body. Phase 2 adds the media bar, playground and quiz.
export default async function LessonPage({ params }: Props) {
  const { locale, courseSlug, lessonSlug } = await params;
  setRequestLocale(locale);
  const [lesson, all] = await Promise.all([getLesson(courseSlug, lessonSlug), getCourseLessons(courseSlug)]);
  if (!lesson) notFound();

  const t = await getTranslations("lesson");
  const tc = await getTranslations("common");
  const course = lesson.module.course;
  const index = all.findIndex((l) => l.slug === lesson.slug);
  const prev = index > 0 ? all[index - 1] : null;
  const next = index >= 0 && index < all.length - 1 ? all[index + 1] : null;
  const minutes = readMinutes(lesson.body);
  const href = (slug: string) => `/courses/${course.slug}/${slug}`;

  return (
    <div
      style={courseStyle(course.color)}
      className="bg-[linear-gradient(to_bottom,var(--color-paper),white_420px)]"
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: lesson.title,
          url: localeUrl(locale, href(lesson.slug)),
          inLanguage: "en",
          isAccessibleForFree: true,
          learningResourceType: "Lesson",
          timeRequired: `PT${minutes}M`,
          isPartOf: {
            "@type": "Course",
            name: course.title,
            url: localeUrl(locale, `/courses/${course.slug}`),
          },
          provider: { "@type": "Organization", name: SITE_NAME, url: siteUrl() },
        }}
      />
      <article className="mx-auto max-w-[780px] px-4.5 pt-6 pb-12">
        <Breadcrumbs
          locale={locale}
          items={[
            { label: tc("allCourses"), href: "/courses" },
            { label: course.title, href: `/courses/${course.slug}`, english: true },
            { label: lesson.title, english: true },
          ]}
        />

        <p className="text-[13px] font-extrabold tracking-wider text-course-strong">
          {t("eyebrow", { n: lesson.module.order + 1 })} · <En>{lesson.module.title.toUpperCase()}</En>
        </p>
        <En as="h1" className="mt-1.5 mb-3 text-[clamp(26px,5vw,34px)] leading-tight font-extrabold text-ink">
          {lesson.title}
        </En>
        <ul className="mb-5 flex flex-wrap items-center gap-2 text-[13px] font-bold text-ink">
          {index >= 0 && (
            <li className="inline-flex items-center gap-1.5 rounded-full bg-course-tint-strong px-3 py-1">
              <BookIcon size={14} className="text-course-strong" />
              {t("position", { n: index + 1, total: all.length })}
            </li>
          )}
          <li className="inline-flex items-center gap-1.5 rounded-full bg-course-tint-strong px-3 py-1">
            <ClockIcon size={14} className="text-course-strong" />
            {t("readTime", { min: minutes })}
          </li>
        </ul>

        {locale !== "en" && (
          <div className="mb-4 rounded-xl border border-saffron bg-cream px-3.5 py-2.5 text-[13px]">
            ℹ️ {t("note")}
          </div>
        )}

        <Card
          className="border-t-[5px] border-t-course text-base leading-[1.75] shadow-sm sm:p-7"
          dir="ltr"
          lang="en"
        >
          <LessonBody blocks={lesson.body} />
        </Card>

        <p className="mt-5 rounded-xl border border-dashed border-course bg-course-tint px-4 py-3 text-sm">
          🧪 {t("practiceSoon")}
        </p>

        <nav aria-label={t("pager")} className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {prev ? (
            <Link
              href={href(prev.slug)}
              rel="prev"
              className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-4 transition hover:border-course hover:bg-course-tint"
            >
              <ArrowBackIcon size={20} className="shrink-0 text-course-strong" />
              <span className="min-w-0">
                <span className="block text-xs font-extrabold tracking-wider text-body uppercase">
                  {t("prev")}
                </span>
                <En className="block truncate font-bold text-ink">{prev.title}</En>
              </span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next ? (
            <Link
              href={href(next.slug)}
              rel="next"
              className="group flex items-center justify-end gap-3 rounded-2xl border border-line bg-white p-4 text-end transition hover:border-course hover:bg-course-tint"
            >
              <span className="min-w-0">
                <span className="block text-xs font-extrabold tracking-wider text-body uppercase">
                  {t("next")}
                </span>
                <En className="block truncate font-bold text-ink">{next.title}</En>
              </span>
              <ArrowForwardIcon size={20} className="shrink-0 text-course-strong" />
            </Link>
          ) : (
            <div className="rounded-2xl border border-dashed border-course bg-course-tint p-4 text-sm sm:col-start-2">
              <p className="font-bold text-ink">{t("lastOne")}</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <ButtonLink href={`/courses/${course.slug}`} kind="course" size="sm">
                  {t("backToCourse")}
                </ButtonLink>
                <ButtonLink href="/courses" kind="ghost" size="sm">
                  {t("exploreMore")}
                </ButtonLink>
              </div>
            </div>
          )}
        </nav>
      </article>
    </div>
  );
}
