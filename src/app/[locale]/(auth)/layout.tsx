import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import AuthScene from "./components/AuthScene";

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
    <div className="lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <AuthScene />
      <main className="flex justify-center px-4 pt-9 pb-14 lg:min-h-svh lg:items-center lg:px-10">
        {children}
      </main>
    </div>
  );
}
