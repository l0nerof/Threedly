"use client";

import { NotFoundArt, UnexpectedArt } from "@/src/business/components/ClayArt";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type ErrorLayoutProps = {
  art: ReactNode;
  title: string;
  description: string;
  role?: "alert";
  children: ReactNode;
};

function ErrorLayout({
  art,
  title,
  description,
  role,
  children,
}: ErrorLayoutProps) {
  return (
    <div
      role={role}
      className="container flex min-h-[80vh] flex-col items-center justify-center gap-4 pt-28 pb-16 text-center"
    >
      {art}
      <h1 className="mt-4 text-3xl text-balance sm:text-5xl">{title}</h1>
      <p className="text-muted-foreground max-w-md text-base text-pretty sm:text-lg">
        {description}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

/** For an address that leads nowhere. */
export function NotFoundPage() {
  const t = useTranslations("Errors");

  return (
    <ErrorLayout
      art={<NotFoundArt />}
      title={t("notFound.title")}
      description={t("notFound.description")}
    >
      <Button asChild size="lg">
        <Link href="/">{t("backHome")}</Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link href="/catalog">{t("toCatalog")}</Link>
      </Button>
    </ErrorLayout>
  );
}

/** For a model that was never in the catalog or is no longer there. */
export function ModelNotFoundPage() {
  const t = useTranslations("Errors");
  const model = useTranslations("ModelPage.notFound");

  return (
    <ErrorLayout
      art={<NotFoundArt />}
      title={model("title")}
      description={model("description")}
    >
      <Button asChild size="lg">
        <Link href="/catalog">{t("toCatalog")}</Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link href="/">{t("backHome")}</Link>
      </Button>
    </ErrorLayout>
  );
}

/** For a designer who was never here or may not publish. */
export function DesignerNotFoundPage() {
  const t = useTranslations("Errors");
  const designer = useTranslations("Designers.profile");

  return (
    <ErrorLayout
      art={<NotFoundArt />}
      title={designer("notFound.title")}
      description={designer("notFound.description")}
    >
      <Button asChild size="lg">
        <Link href="/designers">{designer("backToDesigners")}</Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link href="/">{t("backHome")}</Link>
      </Button>
    </ErrorLayout>
  );
}

/** For a page that exists but broke while it was loading. */
export function UnexpectedErrorPage({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("Errors");

  return (
    <ErrorLayout
      art={<UnexpectedArt />}
      title={t("unexpected.title")}
      description={t("unexpected.description")}
      role="alert"
    >
      <Button size="lg" onClick={() => onRetry()}>
        {t("unexpected.retry")}
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link href="/">{t("backHome")}</Link>
      </Button>
    </ErrorLayout>
  );
}
