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
    <div className="container flex min-h-[calc(100svh-9rem)] flex-col gap-7 pt-28 pb-16 lg:flex-row lg:items-start lg:gap-8 xl:gap-10">
      <ProfileSidebar />
      <div className="w-full min-w-0 flex-1">{children}</div>
    </div>
  );
}
