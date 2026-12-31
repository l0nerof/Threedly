import EditorUnavailable from "@/src/app/[locale]/(main-pages)/profile/uploads/components/EditorUnavailable";
import PublicationEditor from "@/src/app/[locale]/(main-pages)/profile/uploads/components/PublicationEditor";
import { fetchOwnedModelsPageAction } from "@/src/app/[locale]/(main-pages)/profile/uploads/management-actions";
import { mapCategoryGroupRowsToOptions } from "@/src/business/utils/categories";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { authHref } from "@/src/business/utils/returnPath";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocaleCode(locale)) return {};
  const t = await getTranslations({
    locale,
    namespace: "Profile.uploads.editor",
  });
  return {
    title: `${t("newTitle")} - Threedly`,
    robots: { index: false, follow: false },
  };
}

export default async function NewPublicationPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocaleCode(locale)) notFound();
  setRequestLocale(locale);
  const [result, t] = await Promise.all([
    fetchOwnedModelsPageAction(),
    getTranslations({ locale, namespace: "Profile.uploads.editor" }),
  ]);
  if (!result.ok && result.error === "unauthorized")
    redirect(
      `/${locale}${authHref("/login", { next: "/profile/uploads/new" })}`,
    );
  if (!result.ok || !result.page.canUpload)
    return (
      <EditorUnavailable
        title={t("newTitle")}
        reason={
          result.ok
            ? "noUploadAccess"
            : result.error === "timeout"
              ? "loadTimeout"
              : "loadError"
        }
        retryHref="/profile/uploads/new"
      />
    );
  return (
    <PublicationEditor
      initial={null}
      ownerId={result.page.profileId}
      canUpload={result.page.canUpload}
      categoryGroups={
        result.page.categoryGroups
          ? mapCategoryGroupRowsToOptions(result.page.categoryGroups, locale)
          : null
      }
    />
  );
}
