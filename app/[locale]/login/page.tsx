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
  const t = await getTranslations({ locale, namespace: "login" });
  return { title: t("title"), robots: { index: false, follow: true } };
}

// Placeholder — accounts and sign-in are built in Phase 3.
export default async function LoginPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("login");
  const tc = await getTranslations("home");
  return <ComingSoon title={t("title")} body={`${t("sub")} ${t("soon")}`} cta={tc("ctaStart")} />;
}
