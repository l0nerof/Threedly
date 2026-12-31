import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import AuthSlab from "./components/AuthSlab";

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function AuthLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <div className="lg:grid lg:grid-cols-2 lg:gap-3 lg:p-3">
      <AuthSlab />
      <main className="bg-background relative -mt-7 flex justify-center rounded-t-4xl px-4 pt-9 pb-14 lg:mt-0 lg:min-h-[calc(100svh-1.5rem)] lg:items-center lg:px-10">
        {children}
      </main>
    </div>
  );
}
