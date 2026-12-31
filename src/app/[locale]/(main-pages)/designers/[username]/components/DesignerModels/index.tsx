"use client";

import { ListItems } from "@/src/business/components/ListPage/ListItems";
import ModelCard from "@/src/business/components/ModelCard";
import {
  CATALOG_EAGER_COVERS,
  CATALOG_GRID_CLASS,
  CATALOG_IMAGE_SIZES,
  CATALOG_PAGE_SIZE,
} from "@/src/business/constants/catalogConfig";
import type { CatalogModelsResult } from "@/src/business/types/catalog";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { updateQuery } from "@/src/shared/hooks/use-url-filters";
import { useLocale, useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useTransition } from "react";

/** The designer's models, page by page. */
function DesignerModels({ models, page, totalCount }: CatalogModelsResult) {
  const t = useTranslations("Designers.profile");
  const catalog = useTranslations("Catalog.resultsArea");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const sectionRef = useRef<HTMLElement>(null);

  const goToPage = (nextPage: number) => {
    const query = updateQuery(searchParams, {
      page: nextPage > 1 ? String(nextPage) : null,
    });
    startTransition(() => router.push(`?${query}`, { scroll: false }));
    sectionRef.current?.scrollIntoView();
    sectionRef.current?.focus({ preventScroll: true });
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="designer-models-title"
      aria-busy={isPending}
      tabIndex={-1}
      className="@container/list flex flex-col gap-5 outline-none"
    >
      <h2 id="designer-models-title" className="text-2xl sm:text-3xl">
        {t("models")}
      </h2>
      <ListItems
        items={models}
        page={page}
        totalCount={totalCount}
        pageSize={CATALOG_PAGE_SIZE}
        isStale={isPending}
        gridClassName={CATALOG_GRID_CLASS}
        renderItem={(model, index) => (
          <ModelCard
            model={model}
            imageLoading={index < CATALOG_EAGER_COVERS ? "eager" : "lazy"}
            imageSizes={CATALOG_IMAGE_SIZES}
          />
        )}
        pageOf={(range) =>
          catalog("pageOf", {
            ...range,
            form: pluralForm(range.total, locale),
          })
        }
        onPageChange={goToPage}
      />
    </section>
  );
}

export default DesignerModels;
