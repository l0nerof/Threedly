import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ReactNode } from "react";
import { ProfileSidebar } from "./components/ProfileSidebar";

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function ProfileLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <div className="flex min-h-[calc(100svh-4rem)] flex-col pt-14 lg:flex-row lg:items-start">
      <ProfileSidebar />
      <div className="w-full min-w-0 flex-1 px-4 pt-8 pb-16 sm:px-6 lg:px-10 lg:pt-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </div>
    </div>
  );
}
