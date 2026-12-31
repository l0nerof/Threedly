import BoundingBox from "@/src/business/components/BoundingBox";
import Note from "@/src/business/components/Note";
import { ownedModelsRequestSchema } from "@/src/business/schemas/modelManagement";
import { mapCategoryGroupRowsToOptions } from "@/src/business/utils/categories";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { publicationPageNumber } from "@/src/business/utils/modelPublicationEditor";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { authHref } from "@/src/business/utils/returnPath";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { Plus } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import ProfileError from "../components/ProfileError";
import ProfileHeader from "../components/ProfileHeader";
import PublicationDrafts from "./components/PublicationDrafts";
import UploadedModelsList from "./components/UploadedModelsList";
import { fetchPublicationDraftsPageAction } from "./draft-actions";
import { fetchOwnedModelsPageAction } from "./management-actions";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = pageTitle("Profile.uploads");

export default async function ProfileUploadsPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const query = await searchParams;
  const request = ownedModelsRequestSchema.parse({ page: query.page });
  const draftPage = publicationPageNumber(query.draftPage);
  const [t, result, draftResult] = await Promise.all([
    getTranslations({ locale, namespace: "Profile" }),
    fetchOwnedModelsPageAction({ page: query.page }),
    fetchPublicationDraftsPageAction({ page: draftPage }),
  ]);
  if (
    (!result.ok && result.error === "unauthorized") ||
    (!draftResult.ok && draftResult.error === "unauthorized")
  )
    redirect(`/${locale}${authHref("/login", { next: "/profile/uploads" })}`);
  if (
    (result.ok && request.page !== result.page.currentPage) ||
    (draftResult.ok && draftPage !== draftResult.data.currentPage)
  ) {
    const normalized = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (typeof value === "string") normalized.set(key, value);
      else if (Array.isArray(value))
        value.forEach((item) => normalized.append(key, item));
    }
    if (result.ok) normalized.set("page", String(result.page.currentPage));
    if (draftResult.ok && draftPage !== draftResult.data.currentPage)
      normalized.set("draftPage", String(draftResult.data.currentPage));
    redirect(`/${locale}/profile/uploads?${normalized.toString()}`);
  }
  if (!result.ok) {
    return (
      <ProfileError
        title={t("uploads.title")}
        message={t(
          result.error === "timeout"
            ? "uploads.editor.loadTimeout"
            : "uploads.loadError",
        )}
        retry={{
          href: "/profile/uploads",
          label: t("uploads.management.retry"),
        }}
      />
    );
  }

  const { categoryGroups, ...models } = result.page;
  const drafts =
    draftResult.ok &&
    draftResult.data.drafts.some(
      (draft) => draft.creator_id !== models.profileId,
    )
      ? { ok: false as const, error: "session_changed" as const }
      : draftResult;
  const categoryOptions = categoryGroups
    ? mapCategoryGroupRowsToOptions(categoryGroups, locale)
    : null;
  const hasDrafts = drafts.ok && drafts.data.drafts.length > 0;

  return (
    <section className="flex flex-col gap-8">
      <ProfileHeader
        title={t("uploads.title")}
        scene={
          <BoundingBox className="absolute! inset-y-0 right-0 -z-10 w-3/5" />
        }
      >
        {models.canUpload && (
          <Button asChild>
            <Link href="/profile/uploads/new">
              <Plus aria-hidden />
              {t("uploads.editor.create")}
            </Link>
          </Button>
        )}
      </ProfileHeader>
      {!models.canUpload && (
        <Note tone="info">
          {t(
            hasDrafts
              ? "uploads.editor.noUploadAccess"
              : "uploads.editor.noAccessDescription",
          )}
        </Note>
      )}
      {!categoryOptions && (
        <Note tone="error">
          {t("uploads.management.categoriesUnavailable")}{" "}
          <Link
            href="/profile/uploads"
            className="font-medium underline underline-offset-4"
          >
            {t("uploads.management.retry")}
          </Link>
        </Note>
      )}
      <PublicationDrafts
        ownerId={models.profileId}
        canUpload={models.canUpload}
        result={drafts}
      />
      <UploadedModelsList
        key={models.profileId}
        page={models}
        categoryGroups={categoryOptions}
      />
    </section>
  );
}
