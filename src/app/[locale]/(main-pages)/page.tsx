import CategoryTiles from "@/src/business/components/CategoryTiles";
import CreatorsCall from "@/src/business/components/CreatorsCall";
import FeaturedModels from "@/src/business/components/FeaturedModels";
import Hero from "@/src/business/components/Hero";
import Landings from "@/src/business/components/Landings";
import PlanLimits from "@/src/business/components/PlanLimits";
import PopularDesigners from "@/src/business/components/PopularDesigners";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function Home({ params }: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <>
      <Hero locale={locale} />
      {/* The first screen does not wait for the rest of the page. */}
      <Suspense fallback={<div className="min-h-screen" />}>
        <Landings className="container flex flex-col gap-16 pb-16 sm:gap-24 sm:pb-24">
          <CategoryTiles locale={locale} />
          <FeaturedModels />
          <PopularDesigners locale={locale} />
          <PlanLimits locale={locale} />
          <CreatorsCall />
        </Landings>
      </Suspense>
    </>
  );
}
