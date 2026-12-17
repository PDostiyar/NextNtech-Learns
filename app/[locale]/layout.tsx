import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Nunito_Sans, Vazirmatn } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import { dirFor, routing } from "@/i18n/routing";
import { alternatesFor, isNoindex, SITE_NAME, siteUrl } from "@/lib/seo";

const nunito = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });
const vazirmatn = Vazirmatn({ subsets: ["arabic"], variable: "--font-vazirmatn", display: "swap" });

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

// Pages are rendered on first visit, cached, and refreshed in the background at most every
// 5 minutes (ISR). No database is needed at build time; content edits appear within 5 minutes.
export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

export const viewport: Viewport = {
  themeColor: "#0E2258",
  colorScheme: "light",
};

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: { default: t("title"), template: "%s · NextNTech.org" },
    description: t("description"),
    applicationName: SITE_NAME,
    metadataBase: new URL(siteUrl()),
    alternates: alternatesFor(locale),
    openGraph: { siteName: SITE_NAME, type: "website", title: t("title"), description: t("description") },
    twitter: { card: "summary_large_image", title: t("title"), description: t("description") },
    formatDetection: { telephone: false },
    ...(isNoindex() ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const tn = await getTranslations("nav");

  return (
    <html lang={locale} dir={dirFor(locale)} className={`${nunito.variable} ${vazirmatn.variable}`}>
      <body className="flex min-h-screen flex-col">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only z-50 rounded-xl bg-saffron px-4 py-3 font-bold text-ink focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
          >
            {tn("skip")}
          </a>
          <Nav />
          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
