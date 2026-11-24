"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useMemo, useState, type CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/components/ui/cn";
import { En } from "@/components/ui/En";
import {
  ArrowForwardIcon,
  CloseIcon,
  CompassIcon,
  HeartIcon,
  LayersIcon,
  SearchIcon,
} from "@/components/ui/icons";
import { LAST_COURSE_KEY } from "@/components/ui/PathCard";
import { Star8 } from "@/components/ui/Star8";

export type ExplorerCourse = {
  id: string;
  key: string;
  slug: string;
  title: string;
  summary: string;
  emoji: string;
  color: string;
  moduleTitles: string[];
  readyModules: number;
};

const PATH_KEYS = ["frontend", "backend", "fullstack", "python", "mobile", "career"] as const;
type PathKey = (typeof PATH_KEYS)[number];
const isPathKey = (k: string): k is PathKey => (PATH_KEYS as readonly string[]).includes(k);

/** Ink text on light course colors (turquoise, saffron), white on dark ones — keeps WCAG AA contrast. */
function textOn(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.3 ? "var(--color-ink)" : "#fff";
}

/** Course catalog: live search + path chips + course cards. */
export function CourseExplorer({ courses }: { courses: ExplorerCourse[] }) {
  const t = useTranslations("catalog");
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [path, setPath] = useState<string | null>(null);
  const [lastOpened, setLastOpened] = useState<string | null>(null);

  useEffect(() => {
    try {
      setLastOpened(localStorage.getItem(LAST_COURSE_KEY));
    } catch {
      // storage unavailable — no "last opened" badge
    }
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (path && c.key !== path) return false;
      if (!q) return true;
      return [c.title, c.summary, ...c.moduleTitles].some((s) => s.toLowerCase().includes(q));
    });
  }, [courses, query, path]);

  const clear = () => {
    setQuery("");
    setPath(null);
  };

  return (
    <>
      {/* Search panel */}
      <div className="mx-auto max-w-3xl rounded-[18px] border border-line bg-white p-2.5 shadow-[0_18px_40px_-24px_rgb(14_34_88/0.35)] sm:p-3">
        <label htmlFor={searchId} className="sr-only">
          {t("searchLabel")}
        </label>
        <div className="relative">
          <SearchIcon
            className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted"
            size={20}
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-xl border border-line bg-paper/60 py-3.5 ps-12 pe-4 text-[15px] text-ink placeholder:text-muted focus:border-lapis-soft focus:bg-white focus:outline-none"
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <div role="group" aria-label={t("filterLabel")} className="flex flex-wrap gap-2">
            <Chip active={path === null} onClick={() => setPath(null)}>
              {t("all")}
            </Chip>
            {courses.map((c) => (
              <Chip
                key={c.key}
                color={c.color}
                active={path === c.key}
                onClick={() => setPath(path === c.key ? null : c.key)}
              >
                <span aria-hidden="true">{c.emoji}</span>
                {isPathKey(c.key) ? t(`paths.${c.key}`) : <En>{c.title}</En>}
              </Chip>
            ))}
          </div>
          <p className="ms-auto inline-flex items-center gap-1.5 px-1 text-[13px] text-body">
            <CompassIcon size={16} className="text-lapis-soft" />
            {t("anywhere")}
          </p>
        </div>
      </div>

      <p aria-live="polite" className="mx-auto mt-6 mb-3 max-w-5xl text-sm font-semibold text-body">
        {t("showing", { shown: shown.length, total: courses.length })}
      </p>

      {shown.length === 0 ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-line bg-white p-8 text-center">
          <Star8 size={36} className="mx-auto" />
          <h2 className="mt-3 text-lg font-extrabold text-ink">{t("emptyTitle")}</h2>
          <p className="mt-1 mb-4">{t("emptyBody")}</p>
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-xl bg-lapis px-4 py-2.5 text-sm font-bold text-white hover:bg-lapis-soft"
          >
            <CloseIcon size={16} />
            {t("clear")}
          </button>
        </div>
      ) : (
        <ul className="mx-auto grid max-w-5xl gap-5">
          {shown.map((c) => (
            <li key={c.id}>
              <CourseCard course={c} isLastOpened={lastOpened === c.slug} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Chip({
  active,
  color,
  onClick,
  children,
}: {
  active: boolean;
  color?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={{ "--course": color ?? "var(--color-lapis)" } as CSSProperties}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-bold transition-colors",
        active
          ? "ring-course border-course bg-course-tint-strong text-ink shadow-sm ring-1"
          : "border-line bg-white text-ink hover:border-course hover:bg-course-tint",
      )}
    >
      {children}
    </button>
  );
}

function CourseCard({ course: c, isLastOpened }: { course: ExplorerCourse; isLastOpened: boolean }) {
  const t = useTranslations("catalog");
  const total = c.moduleTitles.length;

  return (
    <Link
      href={`/courses/${c.slug}`}
      aria-current={isLastOpened ? "true" : undefined}
      style={{ "--course": c.color, "--on-course": textOn(c.color) } as CSSProperties}
      className={cn(
        "group grid overflow-hidden rounded-[18px] border bg-white transition duration-200 md:grid-cols-[minmax(220px,2fr)_3fr]",
        "hover:-translate-y-1 hover:border-course hover:shadow-course focus-visible:border-course",
        isLastOpened ? "ring-course/25 border-course ring-2" : "border-line",
      )}
    >
      {/* Cover */}
      <div className="relative flex min-h-[150px] items-center justify-center overflow-hidden bg-course-cover md:min-h-full">
        <Star8
          size={190}
          color="#fff"
          className="pointer-events-none absolute -end-10 -bottom-12 opacity-15 transition-transform duration-500 group-hover:rotate-12"
        />
        <span
          aria-hidden="true"
          className="relative grid size-20 place-items-center rounded-2xl bg-white/90 text-[42px] shadow-lg transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"
        >
          {c.emoji}
        </span>
        <span className="absolute start-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-ink/45 px-2.5 py-1 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur-sm">
          <LayersIcon size={14} />
          {t("modulesReady", { ready: c.readyModules, total })}
        </span>
      </div>

      {/* Details */}
      <div className="flex flex-col p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-course-tint px-2.5 py-1 text-xs font-bold text-ink">
            <HeartIcon size={13} className="text-course" />
            {t("free")}
          </span>
          {isLastOpened && (
            <span className="ms-auto inline-flex items-center gap-1 rounded-lg border border-saffron/60 bg-cream px-2.5 py-1 text-xs font-bold text-ink">
              <Star8 size={12} />
              {t("lastOpened")}
            </span>
          )}
        </div>

        <En as="h2" className="text-xl font-extrabold text-ink transition-colors group-hover:text-course">
          {c.title}
        </En>
        <En as="p" className="mt-2 text-[15px] leading-relaxed">
          {c.summary}
        </En>
        <En as="p" className="mt-3 mb-5 line-clamp-2 text-[13px] text-body/80">
          {c.moduleTitles.join(" · ")}
        </En>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
          <div>
            <div className="text-[11px] font-extrabold tracking-[0.14em] text-body uppercase">
              {t("cost")}
            </div>
            <div className="text-2xl font-extrabold text-ink">
              {t("freeValue")} <span className="text-sm font-semibold text-body">{t("forever")}</span>
            </div>
          </div>
          <span
            aria-hidden="true"
            className="grid size-11 place-items-center rounded-xl bg-course text-[var(--on-course)] shadow-sm transition-transform duration-200 group-hover:translate-x-0.5 group-hover:scale-105 rtl:group-hover:-translate-x-0.5"
          >
            <ArrowForwardIcon size={20} />
          </span>
        </div>
      </div>
    </Link>
  );
}
