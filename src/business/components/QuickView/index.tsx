"use client";

import ModelAuthor from "@/src/business/components/ModelAuthor";
import ModelDownload from "@/src/business/components/ModelDownload";
import ModelMedia from "@/src/business/components/ModelMedia";
import PlanBadge from "@/src/business/components/PlanBadge";
import { DARK_CLAY_WELLS } from "@/src/business/constants/clay";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { CatalogModel } from "@/src/business/types/catalog";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { modelFacts } from "@/src/business/utils/modelFacts";
import { pickClay } from "@/src/business/utils/pickClay";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/src/shared/components/Dialog";
import { cn } from "@/src/shared/utils/cn";
import { focusItself } from "@/src/shared/utils/focusItself";
import { ArrowRightIcon, ScanEye, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

const FACTS = ["format", "size", "polygons"] as const;

type QuickViewProps = {
  model: CatalogModel;
  /** Where the button is narrow, it can hide its label and keep the icon. */
  labelClassName?: string;
};

/** A button that shows a model in 3D, and how to get it, over the open list. */
function QuickView({ model, labelClassName }: QuickViewProps) {
  const t = useTranslations("QuickView");
  const locale = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const { title, description } = localizedModelText(model, locale);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={t("open", { title })}>
          <ScanEye className="size-4" aria-hidden />
          <span className={labelClassName}>{t("button")}</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-w-5xl"
        onOpenAutoFocus={focusItself}
        {...(!description && { "aria-describedby": undefined })}
      >
        <ModelGlance model={model} onLeave={() => setIsOpen(false)} />
        <DialogClose asChild>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={t("close")}
            className="absolute top-4 right-4"
          >
            <XIcon aria-hidden className="size-5" />
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

type ModelGlanceProps = {
  model: CatalogModel;
  /** A link was followed out of the dialog. */
  onLeave: () => void;
};

function ModelGlance({ model, onLeave }: ModelGlanceProps) {
  const t = useTranslations("QuickView");
  const pageT = useTranslations("ModelPage");
  const locale = useLocale();
  const { title, description } = localizedModelText(model, locale);
  const { creator, minimum_plan, slug } = model;
  const facts = modelFacts(model, locale);

  return (
    <div className="grid min-h-0 auto-rows-max gap-4 overflow-y-auto overscroll-contain rounded-[inherit] p-2.5 md:grid-cols-[minmax(0,1.3fr)_minmax(20rem,1fr)] md:grid-rows-[auto_1fr] md:gap-y-2">
      <div className="flex min-w-0 flex-col items-start gap-2 p-1.5 pr-14 md:col-start-2 md:pt-3">
        <PlanBadge
          plan={minimum_plan}
          label={PLAN_LABELS[minimum_plan]}
          isSticker
        />
        <DialogTitle className="text-2xl leading-tight text-balance wrap-anywhere sm:text-3xl">
          {title}
        </DialogTitle>
      </div>

      {/* It stays in sight while the words beside it scroll. */}
      <div
        className={cn(
          "bg-muted relative aspect-square max-h-[70dvh] w-full overflow-hidden rounded-2xl md:sticky md:top-0 md:col-start-1 md:row-span-2 md:row-start-1 md:aspect-auto md:max-h-[calc(100dvh-2.75rem)]",
          pickClay(DARK_CLAY_WELLS, slug),
        )}
      >
        <ModelMedia
          model={model}
          title={title}
          loading="eager"
          sizes="(min-width: 1024px) 570px, (min-width: 768px) 55vw, 100vw"
        />
      </div>

      <div className="flex min-w-0 flex-col gap-4 p-1.5 pt-0 md:col-start-2">
        {description && (
          <DialogDescription className="line-clamp-3 text-pretty wrap-anywhere">
            {description}
          </DialogDescription>
        )}

        <dl className="flex flex-wrap gap-2">
          {FACTS.filter((name) => facts[name]).map((name) => (
            <div key={name} className="bg-muted flex-1 rounded-2xl px-3 py-2">
              <dt className="text-muted-foreground text-xs">
                {pageT(`specs.${name}`)}
              </dt>
              <dd className="font-semibold whitespace-nowrap">{facts[name]}</dd>
            </div>
          ))}
        </dl>

        {creator && (
          <ModelAuthor
            creator={creator}
            caption={pageT("designerModels")}
            href={`/designers/${creator.username}?from=/catalog/${slug}`}
            onNavigate={onLeave}
          />
        )}

        <ModelDownload model={model} facts={facts} />

        <Button asChild variant="ghost" className="mt-auto self-start">
          <Link href={`/catalog/${slug}`} onClick={onLeave}>
            {t("page")}
            <ArrowRightIcon aria-hidden />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default QuickView;
