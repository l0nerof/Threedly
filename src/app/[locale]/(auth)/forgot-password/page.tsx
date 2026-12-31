import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { authHref, readReturnPath } from "@/src/business/utils/returnPath";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import AuthPage from "../components/AuthPage";
import ForgotPasswordForm from "../components/ForgotPasswordForm";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string | string[] }>;
};

export const generateMetadata = pageTitle("Auth.forgotPassword");

export default async function ForgotPasswordPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;
  const next = readReturnPath((await searchParams).next);

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations("Auth.forgotPassword");

  return (
    <AuthPage
      title={t("title")}
      description={t("description")}
      link={{ href: authHref("/login", { next }), label: t("backToLogin") }}
    >
      <ForgotPasswordForm />
    </AuthPage>
  );
}
