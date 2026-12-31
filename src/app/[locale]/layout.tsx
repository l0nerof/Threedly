import { LocaleCode } from "@/src/business/constants/localization";
import { QueryProvider } from "@/src/business/providers/QueryProvider";
import { ThemeProvider } from "@/src/business/providers/ThemeProvider";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { routing } from "@/src/i18n/routing";
import { Toaster } from "@/src/shared/components/Sonner";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { NavigationGuardProvider } from "nextjs-nav-guard";
import { ReactNode } from "react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "cyrillic"],
});

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

const metadataByLocale: Record<LocaleCode, Metadata> = {
  [LocaleCode.Ukrainian]: {
    title: "Threedly - 3D-моделі для дизайнерів",
    description: "Знайдіть найкращі 3D-моделі для ваших проєктів",
  },
  [LocaleCode.English]: {
    title: "Threedly - 3D models for designers",
    description: "Find the best 3D models for your projects",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocaleCode(locale)) {
    return metadataByLocale[routing.defaultLocale];
  }
  return metadataByLocale[locale];
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params;
  // Ensure that the incoming `locale` is valid
  if (!isLocaleCode(locale)) {
    notFound();
  }
  // Enable static rendering
  setRequestLocale(locale);

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();
  const t = await getTranslations("Toasts");

  return (
    <html
      // The locale is "ua", while the language's code is "uk".
      lang={locale === LocaleCode.Ukrainian ? "uk" : locale}
      // The padding keeps anchors and focused elements clear of the fixed header.
      className={`${geistSans.variable} ${geistMono.variable} scroll-pt-20`}
      suppressHydrationWarning
    >
      <body className="relative w-full antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            <NextIntlClientProvider messages={messages}>
              <NavigationGuardProvider>
                {children}
                <Toaster containerAriaLabel={t("label")} />
              </NavigationGuardProvider>
            </NextIntlClientProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
