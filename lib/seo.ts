import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";

/** Public base URL (no trailing slash). Set NEXT_PUBLIC_SITE_URL per environment. */
export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export const SITE_NAME = "NextNTech.org";

const OG_LOCALE: Record<Locale, string> = { en: "en_US", fa: "fa_AF", ps: "ps_AF" };

/** Absolute URL of a localized path, e.g. localeUrl("fa", "/courses") → https://…/fa/courses */
export function localeUrl(locale: Locale, path = "") {
  return `${siteUrl()}/${locale}${path === "/" ? "" : path}`;
}

/** Canonical + hreflang links for a path that exists in every locale. */
export function alternatesFor(locale: Locale, path = ""): Metadata["alternates"] {
  return {
    canonical: localeUrl(locale, path),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, localeUrl(l, path)])),
      "x-default": localeUrl(routing.defaultLocale, path),
    },
  };
}

/** Standard page metadata: title, description, canonical/hreflang, Open Graph and Twitter. */
export function pageMetadata({
  locale,
  path = "",
  title,
  description,
  type = "website",
  image,
}: {
  locale: Locale;
  path?: string;
  title?: string;
  description: string;
  type?: "website" | "article";
  /** Share image path, e.g. `/courses/python` → that course's opengraph-image. Defaults to the site image. */
  image?: string;
}): Metadata {
  // A page's own `openGraph` replaces the parent's, file-based image included, so always name the image.
  const og = `${localeUrl(locale, image ?? "")}/opengraph-image`;
  return {
    // Leave `title` out when not given, so the layout's default title is kept.
    ...(title ? { title } : {}),
    description,
    alternates: alternatesFor(locale, path),
    openGraph: {
      type,
      siteName: SITE_NAME,
      title: title ?? SITE_NAME,
      description,
      url: localeUrl(locale, path),
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [{ url: og, width: 1200, height: 630, alt: title ?? SITE_NAME }],
    },
    twitter: { card: "summary_large_image", title: title ?? SITE_NAME, description, images: [og] },
  };
}

/** Escape JSON for safe embedding inside a <script> tag. */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
