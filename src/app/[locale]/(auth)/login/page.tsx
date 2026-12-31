import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import AuthPage from "../components/AuthPage";
import LoginForm from "../components/LoginForm";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ reset?: string }>;
};

export const generateMetadata = pageTitle("Auth.login");

export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { reset } = await searchParams;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations("Auth.login");

  return (
    <AuthPage
      title={t("title")}
      description={t("description")}
      link={{ href: "/signup", label: t("link") }}
    >
      <LoginForm
        successMessage={
          reset === "success" ? t("passwordResetSuccessMessage") : undefined
        }
      />
    </AuthPage>
  );
}
