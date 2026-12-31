import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import AuthPage from "../components/AuthPage";
import ForgotPasswordForm from "../components/ForgotPasswordForm";

type Props = {
  params: Promise<{ locale: string }>;
};

export const generateMetadata = pageTitle("Auth.forgotPassword");

export default async function ForgotPasswordPage({ params }: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations("Auth.forgotPassword");

  return (
    <AuthPage
      title={t("title")}
      description={t("description")}
      link={{ href: "/login", label: t("backToLogin") }}
    >
      <ForgotPasswordForm />
    </AuthPage>
  );
}
