import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import AuthPage from "../components/AuthPage";
import SignupForm from "../components/SignupForm";

type Props = {
  params: Promise<{ locale: string }>;
};

export const generateMetadata = pageTitle("Auth.signup");

export default async function SignupPage({ params }: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations("Auth.signup");

  return (
    <AuthPage
      title={t("title")}
      description={t("description")}
      link={{ href: "/login", label: t("link") }}
    >
      <SignupForm />
    </AuthPage>
  );
}
