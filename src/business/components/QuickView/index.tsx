"use client";

import ModelAuthor from "@/src/business/components/ModelAuthor";
import ModelDownload from "@/src/business/components/ModelDownload";
import ModelMedia from "@/src/business/components/ModelMedia";
import ModelSpecs from "@/src/business/components/ModelSpecs";
import PlanBadge from "@/src/business/components/PlanBadge";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { CatalogModel } from "@/src/business/types/catalog";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { modelFacts } from "@/src/business/utils/modelFacts";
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
import { focusItself } from "@/src/shared/utils/focusItself";
import { ArrowRightIcon, ScanEye, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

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
        className="max-w-5xl overflow-hidden"
        onOpenAutoFocus={focusItself}
        {...(!description && { "aria-describedby": undefined })}
      >
        <div className="flex items-center gap-3 border-b py-2 pr-2 pl-5">
          <DialogTitle className="line-clamp-2 text-base leading-snug wrap-anywhere">
            {title}
          </DialogTitle>
          <PlanBadge plan={model.minimum_plan} />
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("close")}
              className="ml-auto shrink-0"
            >
              <XIcon aria-hidden className="size-5" />
            </Button>
          </DialogClose>
        </div>
        <ModelGlance model={model} onLeave={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

type ModelGlanceProps = {
  model: CatalogModel;
  /** A link was followed out of the dialog. */
  onLeave: () => void;
};

/** A viewport and an inspector, as on the model's own page. */
function ModelGlance({ model, onLeave }: ModelGlanceProps) {
  const t = useTranslations("QuickView");
  const pageT = useTranslations("ModelPage");
  const locale = useLocale();
  const { title, description } = localizedModelText(model, locale);
  const { creator, slug } = model;
  const facts = modelFacts(model, locale);

  return (
    <div className="grid min-h-0 overflow-y-auto overscroll-contain md:h-160 md:grid-cols-[minmax(0,1fr)_21rem] md:grid-rows-[minmax(0,1fr)] md:overflow-hidden">
      <div className="bg-stage relative aspect-square max-h-[60dvh] w-full md:aspect-auto md:max-h-none">
        <ModelMedia
          model={model}
          title={title}
          loading="eager"
          sizes="(min-width: 1024px) 690px, (min-width: 768px) 60vw, 100vw"
        />
      </div>

      <div className="min-w-0 divide-y border-t md:overflow-y-auto md:overscroll-contain md:border-t-0 md:border-l">
        {description && (
          <div className="p-5 sm:p-6">
            <DialogDescription className="line-clamp-3 text-pretty wrap-anywhere">
              {description}
            </DialogDescription>
          </div>
        )}
        {creator && (
          <ModelAuthor
            creator={creator}
            caption={pageT("designerModels")}
            href={`/designers/${creator.username}?from=/catalog/${slug}`}
            onNavigate={onLeave}
          />
        )}
        <ModelDownload model={model} facts={facts} />
        <ModelSpecs specs={facts} />
        <div className="p-3">
          <Button asChild variant="ghost" className="w-full justify-between">
            <Link href={`/catalog/${slug}`} onClick={onLeave}>
              {t("page")}
              <ArrowRightIcon aria-hidden />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default QuickView;
