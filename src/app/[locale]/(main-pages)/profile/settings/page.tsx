import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import ProfileHeader from "../components/ProfileHeader";
import {
  removeAvatarAction,
  updateProfileAction,
  uploadAvatarAction,
} from "./actions";
import ProfileSettingsForm from "./components/ProfileSettingsForm";

type Props = {
  params: Promise<{ locale: string }>;
};

export const generateMetadata = pageTitle("Profile.settings");

export default async function ProfileSettingsPage({ params }: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations("Profile.settings");

  const updateProfileWithLocale = updateProfileAction.bind(null, locale);
  const uploadAvatarWithLocale = uploadAvatarAction.bind(null, locale);
  const removeAvatarWithLocale = removeAvatarAction.bind(null, locale);

  return (
    <section className="flex flex-col gap-7">
      <ProfileHeader title={t("title")} description={t("subtitle")} />
      <ProfileSettingsForm
        onSubmitAction={updateProfileWithLocale}
        onUploadAvatarAction={uploadAvatarWithLocale}
        onRemoveAvatarAction={removeAvatarWithLocale}
      />
    </section>
  );
}
