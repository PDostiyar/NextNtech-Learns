import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ShareButton } from "@/components/layout/ShareButton";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowForwardIcon, CodeIcon, EyeOffIcon, HeartIcon, ShieldIcon } from "@/components/ui/icons";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale }> };

const CONTRIBUTING = "https://github.com/PDostiyar/NextNtech-Learns/blob/staging/CONTRIBUTING.md";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return pageMetadata({ locale, path: "/about", title: t("title"), description: t("metaDescription") });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const th = await getTranslations("home");

  const promise = [
    [HeartIcon, th("safeFreeTitle"), th("safeFreeDesc")],
    [EyeOffIcon, th("safeAdsTitle"), th("safeAdsDesc")],
    [ShieldIcon, th("safeDataTitle"), th("safeDataDesc")],
    [CodeIcon, th("safeOpenTitle"), th("safeOpenDesc")],
  ] as const;

  return (
    <div className="mx-auto max-w-[760px] px-4.5 pt-6 pb-14 text-base leading-[1.7]">
      <Breadcrumbs locale={locale} items={[{ label: t("title") }]} />
      <h1 className="mb-4 text-[clamp(28px,5vw,38px)] leading-tight font-extrabold text-ink">{t("title")}</h1>
      <p className="mb-3.5 text-lg">
        <strong className="text-ink">{t("lead")}</strong> {t("p1")}
      </p>
      <p className="mb-3.5">{t("p2")}</p>
      <p className="mb-8">{t("p3")}</p>

      <h2 className="mb-4 text-2xl font-extrabold text-ink">{t("promiseTitle")}</h2>
      <ul className="mb-10 grid gap-3 sm:grid-cols-2">
        {promise.map(([Icon, title, desc]) => (
          <li key={title} className="flex gap-3 rounded-2xl border border-line bg-white p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lapis/8 text-lapis">
              <Icon size={20} />
            </span>
            <span>
              <strong className="block text-ink">{title}</strong>
              <span className="text-sm leading-normal">{desc}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex flex-col">
          <h2 className="mb-2 text-lg font-extrabold text-ink">{t("contributeTitle")}</h2>
          <p className="mb-4 flex-1 text-[15px]">{t("contributeBody")}</p>
          <ButtonLink href={CONTRIBUTING} kind="ghost" size="sm" className="self-start">
            {t("contributeCta")}
          </ButtonLink>
        </Card>
        <Card className="flex flex-col border-saffron bg-cream">
          <h2 className="mb-2 text-lg font-extrabold text-ink">{t("startTitle")}</h2>
          <p className="mb-4 flex-1 text-[15px]">{t("shareTitle")}</p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/courses" size="sm">
              {t("startCta")}
              <ArrowForwardIcon size={16} />
            </ButtonLink>
            <ShareButton label={t("shareButton")} kind="ghost" className="px-4 py-2 text-sm" />
          </div>
        </Card>
      </div>
    </div>
  );
}
