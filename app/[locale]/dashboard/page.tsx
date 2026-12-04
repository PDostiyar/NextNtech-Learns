import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ComingSoon } from "@/components/layout/ComingSoon";
import type { Locale } from "@/i18n/routing";

// Account pages have nothing for search engines: keep them out of results.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "progress" });
  return { title: t("title"), robots: { index: false, follow: true } };
}

// Placeholder — the real dashboard is built in Phase 4.
export default async function DashboardPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("progress");
  return <ComingSoon title={t("title")} body={t("soon")} cta={t("keep")} />;
}
