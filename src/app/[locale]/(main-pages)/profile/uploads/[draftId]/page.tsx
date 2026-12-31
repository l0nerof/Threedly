import EditorUnavailable from "@/src/app/[locale]/(main-pages)/profile/uploads/components/EditorUnavailable";
import PublicationEditor from "@/src/app/[locale]/(main-pages)/profile/uploads/components/PublicationEditor";
import { fetchPublicationDraftAction } from "@/src/app/[locale]/(main-pages)/profile/uploads/draft-actions";
import { fetchOwnedModelsPageAction } from "@/src/app/[locale]/(main-pages)/profile/uploads/management-actions";
import { publicationIdSchema } from "@/src/business/schemas/modelPublication";
import { mapCategoryGroupRowsToOptions } from "@/src/business/utils/categories";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { authHref } from "@/src/business/utils/returnPath";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";

type Props = { params: Promise<{ locale: string; draftId: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocaleCode(locale)) return {};
  const t = await getTranslations({
    locale,
    namespace: "Profile.uploads.editor",
  });
  return {
    title: `${t("editTitle")} - Threedly`,
    robots: { index: false, follow: false },
  };
}

export default async function PublicationPage({ params }: Props) {
  const { locale, draftId } = await params;
  const id = publicationIdSchema.safeParse(draftId);
  if (!isLocaleCode(locale) || !id.success) notFound();
  setRequestLocale(locale);
  const [result, account, t] = await Promise.all([
    fetchPublicationDraftAction({ draftId: id.data }),
    fetchOwnedModelsPageAction(),
    getTranslations({ locale, namespace: "Profile.uploads.editor" }),
  ]);
  if (
    (!result.ok && result.error === "unauthorized") ||
    (!account.ok && account.error === "unauthorized")
  )
    redirect(
      `/${locale}${authHref("/login", { next: `/profile/uploads/${id.data}` })}`,
    );
  if (!result.ok && result.error === "draft_unavailable") notFound();
  if (!result.ok || !account.ok)
    return (
      <EditorUnavailable
        title={t("editTitle")}
        reason={
          [result, account].some((read) => !read.ok && read.error === "timeout")
            ? "loadTimeout"
            : "loadError"
        }
        retryHref={`/profile/uploads/${id.data}`}
      />
    );
  if (result.data.draft.creator_id !== account.page.profileId) notFound();
  return (
    <PublicationEditor
      key={id.data}
      initial={result.data}
      ownerId={account.page.profileId}
      canUpload={account.page.canUpload}
      categoryGroups={
        account.page.categoryGroups
          ? mapCategoryGroupRowsToOptions(account.page.categoryGroups, locale)
          : null
      }
    />
  );
}
