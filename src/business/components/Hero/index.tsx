import { fetchDesignersCount } from "@/src/app/[locale]/(main-pages)/designers/actions";
import { catalogFormatValues } from "@/src/business/constants/catalogConfig";
import { LocaleCode } from "@/src/business/constants/localization";
import { LIVING_ROOM } from "@/src/business/constants/rooms";
import { fetchCategoriesWithModels } from "@/src/business/queries/categories";
import { fetchRoomModels } from "@/src/business/queries/roomModels";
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
import HeroScene, { type HeroPiece } from "./HeroScene";

type HeroProps = {
  locale: LocaleCode;
};

async function Hero({ locale }: HeroProps) {
  const [t, catalogT, categories, designersCount, models] = await Promise.all([
    getTranslations("Hero"),
    getTranslations("Catalog"),
    loadOrNull("the categories", fetchCategoriesWithModels()),
    loadOrNull("the number of designers", fetchDesignersCount({})),
    loadOrNull(
      "the models of the room",
      fetchRoomModels(LIVING_ROOM.pieces.map(({ slug }) => slug)),
    ),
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
  const pieces = LIVING_ROOM.pieces.map((piece): HeroPiece => {
    const model = models?.find(({ slug }) => slug === piece.slug);
    const category = categories?.find(({ slug }) => slug === piece.category);
    if (!model) {
      return {
        ...piece,
        title: category ? localizedName(category, locale) : t("scene.piece"),
        href: `/catalog?category=${piece.category}`,
        cover: `/demo/${piece.slug}.webp`,
      };
    }
    return {
      ...piece,
      title: locale === LocaleCode.Ukrainian ? model.title_ua : model.title_en,
      href: `/catalog/${model.slug}`,
      cover: model.cover_image_path,
      plan: model.minimum_plan,
      author: model.creator?.username,
    };
  });
  const quickFilters = [
    { href: "/catalog?plans=free", label: t("freeModels") },
    ...catalogFormatValues.map((format) => ({
      href: `/catalog?formats=${format}`,
      label: catalogT(`filters.format.options.${format}`),
    })),
  ];

  return (
    <section aria-labelledby="hero-title">
      <HeroScene pieces={pieces}>
        {facts.length > 0 && (
          <p className="text-muted-foreground font-mono text-sm">
            {facts.join(" · ")}
          </p>
        )}
        <h1
          id="hero-title"
          className="text-4xl leading-none text-balance sm:text-6xl lg:text-5xl xl:text-6xl"
        >
          {t.rich("title", {
            nobr: (chunks) => (
              <span className="whitespace-nowrap">{chunks}</span>
            ),
          })}
        </h1>
        <p className="text-muted-foreground max-w-md text-base text-pretty sm:text-lg">
          {t("description")}
        </p>

        <Form
          action={getPathname({ href: "/catalog", locale })}
          role="search"
          className="pointer-events-auto w-full max-w-lg"
        >
          <InputGroup className="h-12 pr-1">
            <InputGroupAddon className="pl-4 max-[360px]:hidden">
              <SearchIcon aria-hidden className="size-5" />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              name="q"
              enterKeyHint="search"
              autoComplete="off"
              placeholder={catalogT("searchPlaceholder")}
              aria-label={catalogT("searchLabel")}
              className="h-full pr-1 pl-2.5 max-[360px]:pl-4"
            />
            <Button type="submit">{t("search")}</Button>
          </InputGroup>
        </Form>

        <ul
          aria-label={t("quickFilters")}
          className="pointer-events-auto flex flex-wrap gap-2"
        >
          {quickFilters.map(({ href, label }) => (
            <li key={href}>
              <Button asChild variant="outline" size="sm">
                <Link href={href}>{label}</Link>
              </Button>
            </li>
          ))}
        </ul>
      </HeroScene>
    </section>
  );
}

export default Hero;
