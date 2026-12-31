import { fetchCatalogModels } from "@/src/app/[locale]/(main-pages)/catalog/actions";
import { fetchDesignerByUsername } from "@/src/app/[locale]/(main-pages)/designers/actions";
import { ClayHeapArt } from "@/src/business/components/ClayArt";
import { ListMessage } from "@/src/business/components/ListPage/ListMessage";
import { PEBBLE_CLAYS } from "@/src/business/constants/clay";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pickClay } from "@/src/business/utils/pickClay";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { parsePage } from "@/src/shared/utils/parsePage";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { cache } from "react";
import DesignerHero from "./components/DesignerHero";
import DesignerModels from "./components/DesignerModels";

type Props = {
  params: Promise<{ locale: string; username: string }>;
  searchParams: Promise<{ from?: string | string[]; page?: string | string[] }>;
};

const ALL_DESIGNERS = "/designers";

/** Read once for the page and its metadata. */
const getDesigner = cache(fetchDesignerByUsername);

/** Only our own pages that lead here, whatever the address says. */
function resolveBackHref(from = ""): string {
  const isKnown =
    from === "/catalog" ||
    from.startsWith("/catalog/") ||
    from === "/profile/library" ||
    from.startsWith("/profile/library?");

  return isKnown ? from : ALL_DESIGNERS;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, username } = await params;

  if (!isLocaleCode(locale)) {
    return {};
  }

  const [t, designer] = await Promise.all([
    getTranslations({ locale, namespace: "Designers.profile" }),
    getDesigner(username),
  ]);

  if (!designer) {
    return { title: t("notFound.title") };
  }

  return {
    title: t("metadata.title", { username }),
    description: designer.bio || t("metadata.description", { username }),
  };
}

export default async function DesignerPage({ params, searchParams }: Props) {
  const { locale, username } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const [{ from, page }, t, designer] = await Promise.all([
    searchParams,
    getTranslations("Designers.profile"),
    getDesigner(username),
  ]);

  // Before anything is streamed, or the answer would be 200 instead of 404.
  if (!designer) {
    notFound();
  }

  const result = await fetchCatalogModels({
    creatorId: designer.id,
    page: parsePage(page?.toString()),
    sort: "fresh",
  });
  const backHref = resolveBackHref(from?.toString());

  return (
    <div className="container flex flex-col gap-10 pt-20 pb-24 sm:gap-12 sm:pt-24">
      <div className="flex flex-col items-start gap-2">
        <Button asChild variant="ghost" className="font-semibold">
          <Link href={backHref}>
            <ArrowLeft aria-hidden />
            {backHref === ALL_DESIGNERS
              ? t("backToDesigners")
              : t("backToPrevious")}
          </Link>
        </Button>
        <DesignerHero designer={designer} modelsCount={result.totalCount} />
      </div>

      {result.totalCount > 0 ? (
        <DesignerModels {...result} />
      ) : (
        <ListMessage
          art={
            <div className="h-32">
              <ClayHeapArt className={pickClay(PEBBLE_CLAYS, username)} />
            </div>
          }
          title={t("empty.title")}
          description={t("empty.description")}
        >
          <Button asChild size="lg" variant="outline">
            <Link href={ALL_DESIGNERS}>{t("empty.cta")}</Link>
          </Button>
        </ListMessage>
      )}
    </div>
  );
}
