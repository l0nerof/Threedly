import Landings from "@/src/business/components/Landings";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import FAQ from "./components/FAQ";
import PausableClay from "./components/PausableClay";
import PricingCards from "./components/PricingCards";
import PricingHighlights from "./components/PricingHighlights";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Pricing" });

  return { title: t("metadata.title"), description: t("subtitle") };
}

export default async function PricingPage({ params }: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations("Pricing");

  return (
    <Landings className="container flex flex-col gap-16 pt-28 pb-24 sm:gap-24 sm:pt-32">
      <PausableClay
        header={
          <header className="flex flex-col gap-4">
            <p className="text-muted-foreground font-semibold">
              {t("eyebrow")}
            </p>
            <h1 className="text-4xl text-balance sm:text-6xl lg:text-7xl">
              {t("titleStart")} {t("titleAccent")} {t("titleEnd")}
            </h1>
            <p className="text-muted-foreground max-w-2xl text-pretty sm:text-lg">
              {t("subtitle")}
            </p>
          </header>
        }
      >
        <PricingCards />
        <PricingHighlights />
      </PausableClay>
      <FAQ />
    </Landings>
  );
}
