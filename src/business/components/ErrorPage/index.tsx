"use client";

import BoundingBox from "@/src/business/components/BoundingBox";
import MotionButton from "@/src/business/components/MotionButton";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type ErrorLayoutProps = {
  /** Something broke, not just an address that leads nowhere. */
  isBroken?: boolean;
  title: string;
  description: string;
  role?: "alert";
  children: ReactNode;
};

function ErrorLayout({
  isBroken,
  title,
  description,
  role,
  children,
}: ErrorLayoutProps) {
  return (
    <div
      role={role}
      data-box-track
      className="bg-studio relative isolate flex min-h-[calc(100svh-4rem)] flex-col items-center justify-end gap-3 overflow-clip px-4 pt-84 pb-14 text-center sm:pb-20"
    >
      <BoundingBox
        isBroken={isBroken}
        className="absolute! inset-x-0 top-14 bottom-64 -z-10"
      />
      <MotionButton className="absolute top-17 right-3" />
      <h1 className="text-3xl text-balance sm:text-4xl">{title}</h1>
      <p className="text-muted-foreground max-w-md text-pretty">
        {description}
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">{children}</div>
    </div>
  );
}

/** For an address that leads nowhere. */
export function NotFoundPage() {
  const t = useTranslations("Errors");

  return (
    <ErrorLayout
      title={t("notFound.title")}
      description={t("notFound.description")}
    >
      <Button asChild>
        <Link href="/">{t("backHome")}</Link>
      </Button>
      <Button asChild variant="outline">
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
    <ErrorLayout title={model("title")} description={model("description")}>
      <Button asChild>
        <Link href="/catalog">{t("toCatalog")}</Link>
      </Button>
      <Button asChild variant="outline">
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
      title={designer("notFound.title")}
      description={designer("notFound.description")}
    >
      <Button asChild>
        <Link href="/designers">{designer("backToDesigners")}</Link>
      </Button>
      <Button asChild variant="outline">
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
      isBroken
      title={t("unexpected.title")}
      description={t("unexpected.description")}
      role="alert"
    >
      <Button onClick={() => onRetry()}>{t("unexpected.retry")}</Button>
      <Button asChild variant="outline">
        <Link href="/">{t("backHome")}</Link>
      </Button>
    </ErrorLayout>
  );
}
