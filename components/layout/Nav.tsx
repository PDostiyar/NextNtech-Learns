"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, useTransition } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { localeLabels, routing, type Locale } from "@/i18n/routing";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { Logo } from "@/components/ui/Logo";

/** How far the page is scrolled (0–1) and whether it has scrolled at all. */
function useScrollProgress() {
  const [state, setState] = useState({ progress: 0, scrolled: false });
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      setState({ progress: max > 0 ? Math.min(1, y / max) : 0, scrolled: y > 8 });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return state;
}

export function Nav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { progress, scrolled } = useScrollProgress();

  const links = [
    { href: "/courses", label: t("courses") },
    { href: "/dashboard", label: t("progress") },
    { href: "/about", label: t("about") },
  ] as const;

  return (
    <nav
      className={cn(
        "sticky top-0 z-20 px-4 py-3 transition-[background-color,box-shadow] duration-300 sm:px-5",
        scrolled
          ? "bg-ink/88 shadow-[0_10px_30px_-12px_rgb(14_34_88/0.6)] backdrop-blur-md backdrop-saturate-150"
          : "bg-ink",
      )}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-2.5">
        <Link href="/" aria-label={t("home")} className="me-auto rounded-lg">
          <Logo />
        </Link>

        <div className="order-last flex w-full flex-wrap items-center justify-between gap-2 sm:order-none sm:w-auto sm:justify-start">
          {/* Pill group: the active page gets a raised pill and a saffron dot */}
          <span className="flex rounded-xl bg-white/8 p-1 ring-1 ring-white/10">
            {links.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + "/");
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-bold whitespace-nowrap transition-colors sm:px-3 sm:text-[15px]",
                    active
                      ? "bg-white/14 text-white shadow-sm"
                      : "text-white/80 hover:bg-white/8 hover:text-white",
                  )}
                >
                  {l.label}
                  {active && <span className="size-1.5 rounded-full bg-saffron" aria-hidden="true" />}
                </Link>
              );
            })}
          </span>
          <LanguageSwitcher label={t("language")} />
        </div>

        <Link href="/login" className={buttonClasses("primary", "sm")}>
          {t("signin")}
        </Link>
      </div>

      {/* Reading progress */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-saffron transition-transform duration-150 ease-out rtl:origin-right"
        style={{ transform: `scaleX(${progress})` }}
      />
    </nav>
  );
}

function LanguageSwitcher({ label }: { label: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const change = (next: Locale) => {
    startTransition(() => router.replace(pathname, { locale: next, scroll: false }));
  };

  return (
    <span role="group" aria-label={label} className={cn("flex gap-1", pending && "opacity-70")}>
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          onClick={() => change(l)}
          aria-pressed={locale === l}
          className={cn(
            "min-h-9 min-w-9 rounded-lg px-2 py-1.5 text-[13px] font-extrabold whitespace-nowrap transition-colors sm:px-2.5",
            locale === l ? "bg-saffron text-ink" : "bg-white/10 text-white hover:bg-white/20",
          )}
        >
          {localeLabels[l]}
        </button>
      ))}
    </span>
  );
}
