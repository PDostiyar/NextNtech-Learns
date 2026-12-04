import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { En } from "@/components/ui/En";
import { ArrowForwardIcon, BookIcon, CompassIcon, HeartIcon, LayersIcon } from "@/components/ui/icons";
import { RememberCourse } from "@/components/ui/PathCard";
import { Star8 } from "@/components/ui/Star8";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { courseStyle } from "@/lib/course-style";
import { getCourse } from "@/lib/courses";
import { localeUrl, pageMetadata, SITE_NAME, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale; courseSlug: string }> };

// ISR: rendered on first visit, then cached (revalidate is set in the locale layout).
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, courseSlug } = await params;
  const course = await getCourse(courseSlug);
  if (!course) return {};
  const t = await getTranslations({ locale, namespace: "course" });
  return pageMetadata({
    locale,
    path: `/courses/${course.slug}`,
    title: course.title,
    description: t("metaDescription", { summary: course.summary }),
    image: `/courses/${course.slug}`,
  });
}

export default async function CoursePage({ params }: Props) {
  const { locale, courseSlug } = await params;
  setRequestLocale(locale);
  const course = await getCourse(courseSlug);
  if (!course) notFound();

  const t = await getTranslations("common");
  const tc = await getTranslations("course");

  const readyModules = course.modules.filter((m) => m.lessons.length > 0);
  const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);
  const firstModule = readyModules[0];
  const firstLesson = firstModule?.lessons[0];

  return (
    <div style={courseStyle(course.color)}>
      <RememberCourse slug={course.slug} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: course.title,
          description: course.summary,
          url: localeUrl(locale, `/courses/${course.slug}`),
          inLanguage: "en",
          isAccessibleForFree: true,
          educationalLevel: "Beginner",
          audience: { "@type": "EducationalAudience", educationalRole: "student" },
          provider: { "@type": "Organization", name: SITE_NAME, url: siteUrl() },
          offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" },
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: "online",
            courseWorkload: `PT${Math.max(1, lessonCount) * 15}M`,
          },
        }}
      />

      {/* Hero in the course color */}
      <header className="relative overflow-hidden text-white bg-course-hero">
        <Star8
          size={260}
          color="#fff"
          className="pointer-events-none absolute -end-12 -top-14 opacity-[0.12]"
        />
        <Star8
          size={120}
          color="#fff"
          className="pointer-events-none absolute start-[46%] -bottom-12 opacity-[0.08]"
        />
        <div className="relative mx-auto max-w-5xl px-4.5 pt-6 pb-10">
          <Breadcrumbs
            locale={locale}
            tone="light"
            items={[
              { label: t("allCourses"), href: "/courses" },
              { label: course.title, english: true },
            ]}
          />
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div
                className="mb-4 grid size-16 place-items-center rounded-2xl bg-white/15 text-4xl ring-1 ring-white/30 backdrop-blur-sm"
                aria-hidden="true"
              >
                {course.emoji}
              </div>
              <En
                as="h1"
                className="text-[clamp(30px,5.5vw,46px)] leading-[1.1] font-extrabold [text-shadow:0_1px_2px_rgb(14_34_88/0.35)]"
              >
                {course.title}
              </En>
              <En as="p" className="mt-3 text-lg leading-relaxed text-white/95">
                {course.summary}
              </En>
              <p className="mt-2 flex items-center gap-2 text-[15px] text-white/90">
                <CompassIcon size={16} className="shrink-0" />
                {t("anywhereNote")}
              </p>
            </div>
            {firstLesson && (
              <ButtonLink
                href={`/courses/${course.slug}/${firstLesson.slug}`}
                className="self-start bg-white text-ink shadow-lg hover:bg-cream md:self-auto"
              >
                {tc("startFirst")}
                <ArrowForwardIcon size={18} />
              </ButtonLink>
            )}
          </div>
        </div>
      </header>

      {/* Course facts */}
      <div className="border-b border-line bg-white">
        <dl
          aria-label={tc("pathLabel")}
          className="mx-auto grid max-w-5xl grid-cols-1 gap-x-6 gap-y-3 px-4.5 py-4 text-sm sm:grid-cols-3"
        >
          <div className="flex items-center gap-2.5">
            <LayersIcon size={18} className="shrink-0 text-course-strong" />
            <dt className="sr-only">{tc("syllabus")}</dt>
            <dd className="font-bold text-ink">
              {tc("modulesCount", { count: course.modules.length })} ·{" "}
              <span className="font-semibold text-body">
                {tc("readyCount", { count: readyModules.length })}
              </span>
            </dd>
          </div>
          <div className="flex items-center gap-2.5">
            <BookIcon size={18} className="shrink-0 text-course-strong" />
            <dt className="sr-only">{tc("openLesson")}</dt>
            <dd className="font-bold text-ink">{tc("lessons", { count: lessonCount })}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <HeartIcon size={18} className="shrink-0 text-course-strong" />
            <dt className="sr-only">{t("free")}</dt>
            <dd className="font-bold text-ink">{tc("free")}</dd>
          </div>
        </dl>
      </div>

      {/* Syllabus */}
      <section className="mx-auto max-w-5xl px-4.5 py-10" aria-labelledby="syllabus">
        <h2 id="syllabus" className="mb-5 text-2xl font-extrabold text-ink">
          {tc("syllabus")}
        </h2>
        <ol className="grid gap-3.5">
          {course.modules.map((m, i) => {
            const ready = m.lessons.length > 0;
            return (
              <li
                key={m.id}
                className={
                  ready
                    ? "rounded-2xl border border-s-[5px] border-line border-s-course bg-white p-4.5 transition hover:shadow-course sm:p-5"
                    : "rounded-2xl border border-dashed border-line bg-white/60 p-4.5 sm:p-5"
                }
              >
                <div className="flex items-start gap-3.5">
                  <Star8
                    size={28}
                    className="mt-0.5 shrink-0"
                    color={ready ? course.color : "var(--color-line)"}
                    filled={ready}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold tracking-[0.14em] text-course-strong uppercase">
                      {tc("module", { n: i + 1 })}
                    </p>
                    <h3 className="mt-0.5 text-[17px] font-extrabold text-ink">
                      <En>{m.title}</En>
                    </h3>
                    {ready ? (
                      <>
                        <p className="mt-0.5 text-[13px]">{tc("moduleReady")}</p>
                        <ul className="mt-2.5 grid gap-1">
                          {m.lessons.map((l) => (
                            <li key={l.slug}>
                              <Link
                                href={`/courses/${course.slug}/${l.slug}`}
                                className="group inline-flex items-center gap-2 rounded-lg py-1 text-[15px] font-semibold text-lapis underline-offset-4 hover:underline"
                              >
                                <BookIcon size={15} className="shrink-0 text-course-strong" />
                                <En>{l.title}</En>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <p className="mt-1 text-[13px] font-bold text-body">{t("coming")}</p>
                    )}
                  </div>
                  {ready && (
                    <ButtonLink
                      href={`/courses/${course.slug}/${m.lessons[0].slug}`}
                      kind="course"
                      size="sm"
                      className="hidden shrink-0 sm:inline-flex"
                    >
                      {t("start")}
                      <span className="sr-only">
                        {" "}
                        — <En>{m.title}</En>
                      </span>
                    </ButtonLink>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
