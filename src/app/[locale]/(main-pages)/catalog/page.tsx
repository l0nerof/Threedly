import { fetchCategoryGroups } from "@/src/business/queries/categories";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { loadOrNull } from "@/src/business/utils/loadOrNull";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import CatalogShell from "./components/CatalogShell";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Catalog" });

  return {
    title: t("metadata.title"),
    description: t("metadata.description"),
  };
}

export default async function CatalogPage({ params }: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const categoryGroups = await loadOrNull(
    "category groups",
    fetchCategoryGroups(locale),
  );

  return <CatalogShell categoryGroups={categoryGroups ?? []} />;
}
