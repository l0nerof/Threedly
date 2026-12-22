import FollowDesignerButton from "@/src/business/components/FollowDesignerButton";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import SectionHeading from "@/src/business/components/SectionHeading";
import type { LocaleCode } from "@/src/business/constants/localization";
import { fetchPopularDesigners } from "@/src/business/queries/popularDesigners";
import { fetchViewer } from "@/src/business/queries/viewer";
import { loadOrNull } from "@/src/business/utils/loadOrNull";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Link } from "@/src/i18n/routing";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

type PopularDesignersProps = {
  locale: LocaleCode;
};

/** Without designers who have published models there is no such section. */
async function PopularDesigners({ locale }: PopularDesignersProps) {
  const [t, catalogT, designers, viewer] = await Promise.all([
    getTranslations("PopularDesigners"),
    getTranslations("Catalog.resultsArea"),
    loadOrNull("popular designers", fetchPopularDesigners()),
    loadOrNull("the viewer", fetchViewer()),
  ]);

  if (!designers?.length) {
    return null;
  }

  return (
    <section aria-labelledby="designers-title" className="flex flex-col gap-5">
      <SectionHeading
        id="designers-title"
        title={t("title")}
        link={{ href: "/designers", label: t("viewAll") }}
      />
      <ul className="grid gap-3 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
        {designers.map((designer) => (
          <li
            key={designer.id}
            data-land
            className="bg-card inset-shadow-puff flex min-w-0 flex-col gap-3.5 rounded-3xl border p-4.5 shadow-xs sm:rounded-4xl xl:p-5.5"
          >
            <div className="flex items-center gap-3.5">
              <ProfileAvatar
                avatarPath={designer.avatar_path}
                username={designer.username}
                className="size-14"
                sizes="56px"
              />
              <div className="flex min-w-0 flex-col">
                <h3 className="truncate text-lg font-extrabold tracking-tight">
                  <Link
                    href={`/designers/${designer.username}`}
                    className="decoration-primary decoration-2 underline-offset-4 hover:underline"
                  >
                    @{designer.username}
                  </Link>
                </h3>
                <p className="text-muted-foreground text-sm">
                  {catalogT("count", {
                    count: designer.model_count,
                    form: pluralForm(designer.model_count, locale),
                  })}
                </p>
              </div>
            </div>
            {designer.bio && (
              <p className="text-muted-foreground line-clamp-3 wrap-anywhere">
                {designer.bio}
              </p>
            )}
            <div className="mt-auto flex min-h-11 items-center justify-between gap-3">
              <div className="flex -space-x-2">
                {designer.covers.map((cover, index) => (
                  <span
                    key={index}
                    className="bg-muted ring-card relative size-11.5 overflow-hidden rounded-2xl ring-3"
                  >
                    <Image
                      src={cover}
                      alt=""
                      fill
                      sizes="46px"
                      className="object-cover"
                    />
                  </span>
                ))}
              </div>
              {designer.id !== viewer?.id && (
                <FollowDesignerButton
                  designerId={designer.id}
                  showLabel
                  labelClassName="inline"
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default PopularDesigners;
