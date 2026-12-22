import { fetchDesignersCount } from "@/src/app/[locale]/(main-pages)/designers/actions";
import { catalogFormatValues } from "@/src/business/constants/catalogConfig";
import { CATEGORY_CLAYS } from "@/src/business/constants/clay";
import type { LocaleCode } from "@/src/business/constants/localization";
import { fetchCategoriesWithModels } from "@/src/business/queries/categories";
import { localizedName } from "@/src/business/utils/categories";
import { loadOrNull } from "@/src/business/utils/loadOrNull";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Link, getPathname } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/InputGroup";
import { SearchIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Form from "next/form";
import HeroStage from "./HeroStage";

/** As many as fit into a row under the stage. */
const STAGE_CATEGORIES_COUNT = 4;

type HeroProps = {
  locale: LocaleCode;
};

async function Hero({ locale }: HeroProps) {
  const [t, catalogT, categories, designersCount] = await Promise.all([
    getTranslations("Hero"),
    getTranslations("Catalog"),
    loadOrNull("the categories", fetchCategoriesWithModels()),
    loadOrNull("the number of designers", fetchDesignersCount({})),
  ]);

  const countModels = (count: number) =>
    catalogT("resultsArea.count", { count, form: pluralForm(count, locale) });
  const modelsCount = categories?.reduce(
    (total, category) => total + category.modelsCount,
    0,
  );
  const facts = [
    modelsCount && countModels(modelsCount),
    designersCount &&
      t("designers", {
        count: designersCount,
        form: pluralForm(designersCount, locale),
      }),
  ].filter(Boolean);
  const stageCategories = (categories ?? [])
    .flatMap((category) => {
      const clay = CATEGORY_CLAYS[category.slug];
      return clay
        ? {
            slug: category.slug,
            label: localizedName(category, locale),
            count: countModels(category.modelsCount),
            clay,
          }
        : [];
    })
    .slice(0, STAGE_CATEGORIES_COUNT);
  const quickFilters = [
    { href: "/catalog?plans=free", label: t("freeModels") },
    ...catalogFormatValues.map((format) => ({
      href: `/catalog?formats=${format}`,
      label: catalogT(`filters.format.options.${format}`),
    })),
  ];

  return (
    <section
      aria-labelledby="hero-title"
      className="overflow-x-clip pt-28 pb-16 sm:pt-32 sm:pb-24"
    >
      <div className="container grid items-center gap-x-11 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex min-w-0 flex-col items-start gap-5">
          {facts.length > 0 && (
            <p className="text-primary font-semibold">{facts.join(" · ")}</p>
          )}
          <h1
            id="hero-title"
            className="text-4xl leading-none text-balance sm:text-6xl lg:text-5xl xl:text-6xl 2xl:text-7xl"
          >
            {t.rich("title", {
              nobr: (chunks) => (
                <span className="whitespace-nowrap">{chunks}</span>
              ),
            })}
          </h1>
          <p className="text-muted-foreground max-w-prose text-base text-pretty sm:text-lg">
            {t("description")}
          </p>

          <Form
            action={getPathname({ href: "/catalog", locale })}
            role="search"
            className="w-full max-w-xl"
          >
            <InputGroup className="bg-surface inset-shadow-puff h-14 rounded-full shadow-xs">
              <InputGroupAddon className="pl-5 max-[360px]:hidden">
                <SearchIcon aria-hidden className="size-5" />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                name="q"
                enterKeyHint="search"
                autoComplete="off"
                placeholder={catalogT("searchPlaceholder")}
                aria-label={catalogT("searchLabel")}
                className="h-full pr-1 pl-2.5 max-[360px]:pl-5 md:text-base"
              />
              <Button type="submit" className="mr-1.5">
                {t("search")}
              </Button>
            </InputGroup>
          </Form>

          <ul aria-label={t("quickFilters")} className="flex flex-wrap gap-2">
            {quickFilters.map(({ href, label }) => (
              <li key={href}>
                <Button asChild variant="outline">
                  <Link href={href}>{label}</Link>
                </Button>
              </li>
            ))}
          </ul>
        </div>

        <HeroStage categories={stageCategories} />
      </div>
    </section>
  );
}

export default Hero;
