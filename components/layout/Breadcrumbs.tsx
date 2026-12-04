import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/seo/JsonLd";
import { En } from "@/components/ui/En";
import { cn } from "@/components/ui/cn";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { localeUrl } from "@/lib/seo";

export type Crumb = { label: string; href?: string; english?: boolean };

/** Visible breadcrumb trail + matching BreadcrumbList structured data. The last crumb is the current page. */
export async function Breadcrumbs({
  locale,
  items,
  tone = "dark",
}: {
  locale: Locale;
  items: Crumb[];
  tone?: "dark" | "light";
}) {
  const t = await getTranslations("common");
  const all: Crumb[] = [{ label: t("home"), href: "/" }, ...items];

  return (
    <>
      <nav aria-label={t("breadcrumb")} className="mb-4 text-sm">
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {all.map((c, i) => {
            const last = i === all.length - 1;
            const label = c.english ? <En>{c.label}</En> : c.label;
            return (
              <li key={i} className="flex items-center gap-1.5">
                {last || !c.href ? (
                  <span
                    aria-current={last ? "page" : undefined}
                    className={cn("font-bold", tone === "light" ? "text-white" : "text-ink")}
                  >
                    {label}
                  </span>
                ) : (
                  <Link
                    href={c.href}
                    className={cn(
                      "rounded font-semibold underline-offset-4 hover:underline",
                      tone === "light" ? "text-white/85 hover:text-white" : "text-lapis",
                    )}
                  >
                    {label}
                  </Link>
                )}
                {!last && (
                  <span aria-hidden="true" className={tone === "light" ? "text-white/60" : "text-muted"}>
                    <span className="inline-block rtl:-scale-x-100">›</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.label,
            ...(c.href ? { item: localeUrl(locale, c.href) } : {}),
          })),
        }}
      />
    </>
  );
}
