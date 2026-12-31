import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import AuthPage from "../components/AuthPage";
import VerifyEmailForm from "../components/VerifyEmailForm";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ email?: string }>;
};

export const generateMetadata = pageTitle("Auth.verifyEmail");

export default async function VerifyEmailPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { email } = await searchParams;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations("Auth.verifyEmail");

  return (
    <AuthPage
      title={t("title")}
      description={t("description")}
      link={{ href: "/signup", label: t("backToSignup") }}
    >
      <VerifyEmailForm initialEmail={email ?? ""} />
    </AuthPage>
  );
}
