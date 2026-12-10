import { getLocale, getTranslations } from "next-intl/server";
import { En } from "@/components/ui/En";
import { Logo } from "@/components/ui/Logo";
import { Link } from "@/i18n/navigation";
import { localeLabels, routing } from "@/i18n/routing";
import { getCourses } from "@/lib/courses";

const REPO = "https://github.com/PDostiyar/NextNtech-Learns";

export async function Footer() {
  const t = await getTranslations("footer");
  const tn = await getTranslations("nav");
  const locale = await getLocale();
  const courses = await getCourses();

  const linkClass = "rounded text-[#c7d0ec] underline-offset-4 hover:text-white hover:underline";
  const headClass = "mb-3 text-xs font-extrabold tracking-[0.16em] text-saffron uppercase";

  return (
    <footer className="bg-ink px-4.5 pt-12 pb-8 text-sm text-[#c7d0ec]">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label={tn("home")} className="inline-block rounded-lg">
            <Logo />
          </Link>
          <p className="mt-3 max-w-xs leading-relaxed">{t("tagline")}</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={t("promiseLabel")}>
            {[t("promiseFree"), t("promiseAds"), t("promiseTrackers")].map((p) => (
              <li
                key={p}
                className="rounded-full bg-white/8 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/15"
              >
                {p}
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label={t("learn")}>
          <h2 className={headClass}>{t("learn")}</h2>
          <ul className="grid gap-2">
            {courses.map((c) => (
              <li key={c.id}>
                <Link href={`/courses/${c.slug}`} className={linkClass}>
                  <En>{c.title}</En>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("project")}>
          <h2 className={headClass}>{t("project")}</h2>
          <ul className="grid gap-2">
            <li>
              <Link href="/about" className={linkClass}>
                {tn("about")}
              </Link>
            </li>
            <li>
              <a href={`${REPO}/blob/staging/CONTRIBUTING.md`} className={linkClass}>
                {t("contribute")}
              </a>
            </li>
            <li>
              <a href={`${REPO}/blob/staging/CODE_OF_CONDUCT.md`} className={linkClass}>
                {t("conduct")}
              </a>
            </li>
            <li>
              <a href={`${REPO}/blob/staging/SECURITY.md`} className={linkClass}>
                {t("safety")}
              </a>
            </li>
            <li>
              <a href={REPO} className={linkClass}>
                {t("openSource")}
              </a>
            </li>
          </ul>
        </nav>

        <nav aria-label={t("languages")}>
          <h2 className={headClass}>{t("languages")}</h2>
          <ul className="grid gap-2">
            {routing.locales.map((l) => (
              <li key={l}>
                <Link
                  href="/"
                  locale={l}
                  lang={l}
                  aria-current={l === locale ? "true" : undefined}
                  className={`${linkClass} ${l === locale ? "font-extrabold text-white" : ""}`}
                >
                  {l === "en" ? "English" : localeLabels[l]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-6 text-xs">
        <p>{t("rights", { year: new Date().getFullYear() })}</p>
        <p>{t("license")}</p>
      </div>
    </footer>
  );
}
