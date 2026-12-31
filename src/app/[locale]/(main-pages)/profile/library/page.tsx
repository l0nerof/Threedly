import { profileLibraryRequestSchema } from "@/src/business/schemas/profileLibrary";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { authHref } from "@/src/business/utils/returnPath";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import ProfileError from "../components/ProfileError";
import ProfileHeader from "../components/ProfileHeader";
import { fetchProfileLibraryData } from "./actions";
import ProfileLibraryTabs from "./components/ProfileLibraryTabs";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const generateMetadata = pageTitle("Profile.library");

export default async function ProfileLibraryPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const query = await searchParams;
  const request = profileLibraryRequestSchema.parse(query);
  const [t, result] = await Promise.all([
    getTranslations({ locale, namespace: "Profile" }),
    fetchProfileLibraryData(query),
  ]);

  if (!result.ok) {
    const address = `/profile/library?tab=${request.tab}&page=${request.page}`;
    if (result.error === "unauthorized")
      redirect(`/${locale}${authHref("/login", { next: address })}`);
    return (
      <ProfileError
        title={t("library.title")}
        message={t(
          result.error === "timeout"
            ? "library.loadTimeout"
            : "library.loadError",
        )}
        retry={{ href: address, label: t("library.retry") }}
      />
    );
  }

  const { library } = result;
  if (request.page !== library.current_page) {
    const normalized = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (typeof value === "string") normalized.set(key, value);
      else if (Array.isArray(value))
        value.forEach((item) => normalized.append(key, item));
    }
    normalized.set("tab", library.active_tab);
    normalized.set("page", String(library.current_page));
    redirect(`/${locale}/profile/library?${normalized.toString()}`);
  }

  return (
    <section className="flex flex-col gap-6">
      <ProfileHeader title={t("library.title")} />
      <ProfileLibraryTabs
        key={library.profile_id}
        library={library}
        locale={locale}
      />
    </section>
  );
}
