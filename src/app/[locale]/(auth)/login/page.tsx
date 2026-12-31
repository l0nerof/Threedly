import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { authHref, readReturnPath } from "@/src/business/utils/returnPath";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import AuthPage from "../components/AuthPage";
import LoginForm from "../components/LoginForm";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    email?: string;
    next?: string | string[];
    reset?: string;
  }>;
};

export const generateMetadata = pageTitle("Auth.login");

export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const query = await searchParams;
  const next = readReturnPath(query.next);

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations("Auth.login");

  return (
    <AuthPage
      title={t("title")}
      description={t("description")}
      link={{ href: authHref("/signup", { next }), label: t("link") }}
    >
      <LoginForm
        email={query.email}
        next={next}
        successMessage={
          query.reset === "success"
            ? t("passwordResetSuccessMessage")
            : undefined
        }
      />
    </AuthPage>
  );
}
