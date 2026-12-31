import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { authHref, readReturnPath } from "@/src/business/utils/returnPath";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import AuthPage from "../components/AuthPage";
import VerifyEmailForm from "../components/VerifyEmailForm";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    email?: string;
    from?: string;
    next?: string | string[];
  }>;
};

export const generateMetadata = pageTitle("Auth.verifyEmail");

export default async function VerifyEmailPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const query = await searchParams;
  const next = readReturnPath(query.next);

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations("Auth.verifyEmail");

  return (
    <AuthPage
      title={t("title")}
      description={t("description")}
      link={{ href: authHref("/signup", { next }), label: t("backToSignup") }}
    >
      <VerifyEmailForm
        initialEmail={query.email ?? ""}
        isCodeSent={query.from !== "login"}
        next={next}
      />
    </AuthPage>
  );
}
