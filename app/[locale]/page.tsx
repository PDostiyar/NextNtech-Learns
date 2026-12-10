import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ShareButton } from "@/components/layout/ShareButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { En } from "@/components/ui/En";
import {
  ArrowForwardIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  EyeOffIcon,
  GlobeIcon,
  HeartIcon,
  ShieldIcon,
} from "@/components/ui/icons";
import { PathCard } from "@/components/ui/PathCard";
import { Star8 } from "@/components/ui/Star8";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { courseStyle } from "@/lib/course-style";
import { getCourses, getFirstLesson, getLesson, getSiteStats } from "@/lib/courses";
import { readMinutes } from "@/lib/lesson-blocks";
import { localeUrl, pageMetadata, SITE_NAME, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  // No `title` here: the layout's default title is used as-is (no "· NextNTech.org" suffix).
  return pageMetadata({ locale, description: t("description") });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  const tm = await getTranslations("meta");
  const [courses, stats] = await Promise.all([getCourses(), getSiteStats()]);

  // "New to coding?" → the very first ready lesson of the first course (in catalog order).
  const starter = courses.find((c) => c.readyModules > 0);
  const firstRef = starter ? await getFirstLesson(starter.slug) : null;
  const first = starter && firstRef ? await getLesson(starter.slug, firstRef.slug) : null;

  const [titleStart, titleEnd] = t("heroTitle").split("—");
  const trust = [
    [HeartIcon, t("trustFree")],
    [EyeOffIcon, t("trustAds")],
    [CheckIcon, t("trustOrder")],
    [GlobeIcon, t("trustLanguages")],
  ] as const;
  const steps = [
    ["📖", t("stepRead"), t("stepReadDesc")],
    ["🧪", t("stepPractice"), t("stepPracticeDesc")],
    ["✅", t("stepAnswer"), t("stepAnswerDesc")],
    ["🏅", t("stepAchieve"), t("stepAchieveDesc")],
  ] as const;
  const safety = [
    [EyeOffIcon, t("safeAdsTitle"), t("safeAdsDesc")],
    [ShieldIcon, t("safeDataTitle"), t("safeDataDesc")],
    [CodeIcon, t("safeOpenTitle"), t("safeOpenDesc")],
    [HeartIcon, t("safeFreeTitle"), t("safeFreeDesc")],
  ] as const;
  const numbers = [
    [stats.courses, t("statCourses", { count: stats.courses })],
    [stats.modules, t("statModules", { count: stats.modules })],
    [stats.lessons, t("statLessons", { count: stats.lessons })],
    ["$0", t("statCost")],
  ] as const;

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            name: SITE_NAME,
            url: siteUrl(),
            logo: `${siteUrl()}/apple-icon`,
            description: tm("description"),
            nonprofitStatus: "Nonprofit",
            sameAs: ["https://github.com/PDostiyar/NextNtech-Learns"],
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: localeUrl(locale),
            inLanguage: locale,
          },
        ]}
      />

      {/* Hero */}
      <header className="relative overflow-hidden bg-[linear-gradient(160deg,var(--color-ink)_0%,var(--color-lapis)_70%)] px-5 pt-13 pb-16 text-center text-white">
        <Star8
          size={220}
          color="#fff"
          className="pointer-events-none absolute -start-5 -top-5 opacity-[0.08]"
        />
        <Star8
          size={260}
          color="#fff"
          className="pointer-events-none absolute -end-7 -bottom-10 opacity-[0.08]"
        />
        <div className="relative mx-auto max-w-[720px]">
          <p className="mb-4.5 inline-block rounded-full bg-white/12 px-4 py-1.5 text-[13px] font-bold tracking-wider">
            {t("badge")}
          </p>
          <h1 className="mb-4 text-[clamp(30px,6.2vw,50px)] leading-[1.15] font-extrabold text-balance">
            {titleStart}
            {titleEnd !== undefined && <span className="text-saffron">—{titleEnd}</span>}
          </h1>
          <p className="mx-auto mb-3 max-w-[620px] text-lg leading-[1.7] text-white/90">{t("heroSub")}</p>
          <p className="mb-7 text-[15px] text-white/85">🧭 {t("heroAnywhere")}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href="/courses" className="shadow-[0_8px_24px_rgb(245_165_36/0.35)]">
              {t("ctaStart")}
              <ArrowForwardIcon size={18} />
            </ButtonLink>
            <ShareButton
              label={t("ctaInvite")}
              kind="ghost"
              className="border-white text-white hover:bg-white/10"
            />
          </div>
          <ul
            aria-label={t("trustLabel")}
            className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2.5 text-sm font-semibold text-white/90"
          >
            {trust.map(([Icon, label]) => (
              <li key={label} className="inline-flex items-center gap-1.5">
                <Icon size={16} className="text-saffron" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* Real numbers (counted from the database, never invented) */}
      <section aria-label={t("statsLabel")} className="relative z-10 mx-auto -mt-8 max-w-[980px] px-4.5">
        <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_12px_32px_rgb(14_34_88/0.10)] sm:grid-cols-4">
          {numbers.map(([value, label], i) => (
            <div
              key={label}
              className={`flex flex-col items-center px-3 py-4.5 text-center ${i % 2 ? "border-s border-line" : ""} ${i > 1 ? "border-t border-line sm:border-t-0" : ""} ${i === 2 ? "sm:border-s" : ""}`}
            >
              <dt className="order-2 text-[13px] font-semibold text-body">{label}</dt>
              <dd className="order-1 text-[28px] leading-none font-extrabold text-ink tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Quick start for beginners */}
      {starter && first && (
        <section className="mx-auto max-w-[980px] px-4.5 pt-9">
          <div
            style={courseStyle(starter.color)}
            className="flex flex-col gap-4 rounded-2xl border-2 border-course bg-course-tint p-5 sm:flex-row sm:items-center sm:p-6"
          >
            <div
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-3xl shadow-sm"
              aria-hidden="true"
            >
              {starter.emoji}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-extrabold text-ink">{t("quickTitle")}</h2>
              <p className="mt-1 text-[15px] leading-relaxed">
                {t("quickBody", { min: readMinutes(first.body) })}
              </p>
              <p className="mt-1.5 inline-flex flex-wrap items-center gap-1.5 text-[13px] font-bold text-course-strong">
                <ClockIcon size={14} />
                {t("quickFrom", { course: starter.title })} · <En>{first.title}</En>
              </p>
            </div>
            <ButtonLink href={`/courses/${starter.slug}/${first.slug}`} kind="course" className="shrink-0">
              {t("quickCta")}
              <ArrowForwardIcon size={18} />
            </ButtonLink>
          </div>
        </section>
      )}

      {/* Course paths */}
      <section className="mx-auto max-w-[980px] px-4.5 py-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="mb-1.5 text-[clamp(24px,4vw,30px)] font-extrabold text-ink">{t("pickStart")}</h2>
            <p>{tc("anywhereNote")}</p>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 rounded-lg font-bold text-lapis underline-offset-4 hover:underline"
          >
            {tc("allCourses")}
            <ArrowForwardIcon size={16} />
          </Link>
        </div>
        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr))] gap-4">
          {courses.map((c) => (
            <PathCard key={c.id} href={`/courses/${c.slug}`} color={c.color} courseSlug={c.slug}>
              <div className="text-3xl" aria-hidden="true">
                {c.emoji}
              </div>
              <En as="h3" className="mt-2 mb-1.5 text-lg font-extrabold text-ink">
                {c.title}
              </En>
              <En as="p" className="mb-2.5 text-sm leading-normal">
                {c.summary}
              </En>
              <span className="text-[13px] font-bold text-course-strong">
                {t("modulesReady", { count: c.readyModules })}
              </span>
            </PathCard>
          ))}
        </div>
      </section>

      {/* How every lesson works */}
      <section className="border-t border-line bg-white px-4.5 py-11">
        <div className="mx-auto max-w-[980px]">
          <h2 className="mb-6 text-[clamp(24px,4vw,30px)] font-extrabold text-ink">{t("howTitle")}</h2>
          <ol className="grid [grid-template-columns:repeat(auto-fill,minmax(min(210px,100%),1fr))] gap-4">
            {steps.map(([emoji, title, desc], i) => (
              <li key={title} className="relative rounded-2xl border border-line bg-paper p-5">
                <span
                  className="absolute end-4 top-4 grid size-7 place-items-center rounded-full bg-ink text-xs font-extrabold text-white"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div className="mb-2 text-[28px]" aria-hidden="true">
                  {emoji}
                </div>
                <h3 className="font-extrabold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-normal">{desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* For parents and teachers */}
      <section className="bg-paper px-4.5 py-12">
        <div className="mx-auto grid max-w-[980px] gap-8 md:grid-cols-[1fr_1.4fr] md:items-center">
          <div>
            <p className="text-[13px] font-extrabold tracking-[0.16em] text-lapis uppercase">
              {t("safetyEyebrow")}
            </p>
            <h2 className="mt-2 text-[clamp(24px,4vw,32px)] leading-tight font-extrabold text-ink">
              {t("safetyTitle")}
            </h2>
            <p className="mt-3 leading-relaxed">{t("safetySub")}</p>
            <Link
              href="/about"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg font-bold text-lapis underline-offset-4 hover:underline"
            >
              {t("safetyMore")}
              <ArrowForwardIcon size={16} />
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {safety.map(([Icon, title, desc]) => (
              <li key={title} className="rounded-2xl border border-line bg-white p-4.5">
                <span className="mb-2.5 grid size-10 place-items-center rounded-xl bg-lapis/8 text-lapis">
                  <Icon size={20} />
                </span>
                <h3 className="font-extrabold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-normal">{desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Final call to action */}
      <section className="px-4.5 pt-4 pb-14">
        <div className="relative mx-auto max-w-[980px] overflow-hidden rounded-3xl bg-[linear-gradient(135deg,var(--color-ink),var(--color-lapis))] px-6 py-10 text-center text-white sm:px-10">
          <Star8
            size={180}
            color="#F5A524"
            className="pointer-events-none absolute -end-10 -top-12 opacity-20"
          />
          <h2 className="relative text-[clamp(24px,4.5vw,34px)] font-extrabold">{t("ctaTitle")}</h2>
          <p className="relative mx-auto mt-2 max-w-xl text-white/90">{t("ctaBody")}</p>
          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/courses">
              {t("ctaBrowse")}
              <ArrowForwardIcon size={18} />
            </ButtonLink>
            {starter && first && (
              <ButtonLink
                href={`/courses/${starter.slug}/${first.slug}`}
                kind="ghost"
                className="border-white text-white hover:bg-white/10"
              >
                {t("quickCta")}
              </ButtonLink>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
