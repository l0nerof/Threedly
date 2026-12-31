import Landings from "@/src/business/components/Landings";
import MotionButton from "@/src/business/components/MotionButton";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import FAQ from "./components/FAQ";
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
    <>
      <header className="bg-studio border-b pt-14">
        <div className="relative container flex flex-col gap-3 pt-12 pb-32 sm:pt-16 sm:pb-36">
          <p className="text-muted-foreground font-mono text-sm">
            {t("eyebrow")}
          </p>
          <h1 className="max-w-3xl text-4xl leading-none text-balance sm:text-5xl">
            {t("titleStart")} {t("titleAccent")} {t("titleEnd")}
          </h1>
          <p className="text-muted-foreground max-w-2xl text-pretty">
            {t("subtitle")}
          </p>
          <MotionButton className="absolute top-3 right-4" />
        </div>
      </header>
      <div className="container -mt-20 flex flex-col gap-6 pb-14 sm:pb-20">
        <PricingCards />
        <PricingHighlights />
      </div>
      <Landings className="container pb-24">
        <FAQ />
      </Landings>
    </>
  );
}
