import PlanBadge from "@/src/business/components/PlanBadge";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import Username from "@/src/business/components/Username";
import type { LocaleCode } from "@/src/business/constants/localization";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { SearchAnswer } from "@/src/business/types/search";
import { localizedName } from "@/src/business/utils/categories";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { ArrowRightIcon, type LucideIcon, ShapesIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import type { ReactNode, Ref } from "react";
import { SearchOption } from "./SearchOption";

function IconPicture({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="bg-stage text-muted-foreground flex size-11 shrink-0 items-center justify-center rounded-lg border">
      <Icon aria-hidden className="size-4" />
    </span>
  );
}

type GroupProps = {
  id: string;
  title: string;
  children: ReactNode[];
};

/** Nothing at all without results. */
function Group({ id, title, children }: GroupProps) {
  if (children.length === 0) return null;

  return (
    <div role="group" aria-labelledby={id} className="pb-2">
      <div
        id={id}
        role="presentation"
        className="text-muted-foreground px-1.5 pt-1.5 pb-1 text-sm"
      >
        {title}
      </div>
      {children}
    </div>
  );
}

type SearchResultsProps = {
  ref: Ref<HTMLDivElement>;
  id: string;
  answer: SearchAnswer;
  activeId: string | null;
  onPoint: (id: string) => void;
  onLeave: () => void;
  className?: string;
};

export function SearchResults({
  ref,
  id,
  answer,
  activeId,
  onPoint,
  onLeave,
  className,
}: SearchResultsProps) {
  const t = useTranslations("Search");
  const catalogT = useTranslations("Catalog.resultsArea");
  const locale = useLocale() as LocaleCode;
  const { categories, designers, models, modelsCount, text } = answer;

  const modelsCountText = (count: number) => (
    <span className="text-muted-foreground shrink-0 font-mono text-xs">
      {catalogT("count", { count, form: pluralForm(count, locale) })}
    </span>
  );
  const optionProps = (name: string) => {
    const optionId = `${id}-${name}`;

    return {
      id: optionId,
      isActive: optionId === activeId,
      onPoint: () => onPoint(optionId),
      onFollow: onLeave,
    };
  };

  return (
    <div
      ref={ref}
      id={id}
      role="listbox"
      aria-label={t("results")}
      className={className}
    >
      <Group id={`${id}-categories`} title={t("categories")}>
        {categories.map((category) => (
          <SearchOption
            key={category.id}
            {...optionProps(category.id)}
            href={`/catalog?category=${category.slug}`}
            picture={<IconPicture icon={ShapesIcon} />}
            title={localizedName(category, locale)}
            note={modelsCountText(category.modelsCount)}
          />
        ))}
      </Group>

      <Group id={`${id}-models`} title={text ? t("models") : t("popular")}>
        {models.map((model) => (
          <SearchOption
            key={model.id}
            {...optionProps(model.id)}
            href={`/catalog/${model.slug}`}
            picture={
              <span className="bg-stage relative size-11 shrink-0 overflow-hidden rounded-lg border">
                <Image
                  src={model.cover_image_path}
                  alt=""
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </span>
            }
            title={localizedModelText(model, locale).title}
            caption={model.category && localizedName(model.category, locale)}
            note={
              <PlanBadge
                plan={model.minimum_plan}
                label={PLAN_LABELS[model.minimum_plan]}
              />
            }
          />
        ))}
      </Group>

      <Group id={`${id}-designers`} title={t("designers")}>
        {designers.map((designer) => (
          <SearchOption
            key={designer.id}
            {...optionProps(designer.id)}
            href={`/designers/${designer.username}`}
            picture={
              <ProfileAvatar
                avatarPath={designer.avatar_path}
                username={designer.username}
                className="size-11"
                sizes="44px"
              />
            }
            title={<Username username={designer.username} />}
            caption={designer.bio}
          />
        ))}
      </Group>

      {text && modelsCount > 0 && (
        <SearchOption
          {...optionProps("all")}
          href={`/catalog?q=${encodeURIComponent(text)}`}
          picture={<IconPicture icon={ArrowRightIcon} />}
          title={t("allResults")}
          note={modelsCountText(modelsCount)}
        />
      )}
    </div>
  );
}
