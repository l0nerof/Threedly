import { LocaleCode } from "@/src/business/constants/localization";
import { QueryProvider } from "@/src/business/providers/QueryProvider";
import { ThemeProvider } from "@/src/business/providers/ThemeProvider";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { routing } from "@/src/i18n/routing";
import { Toaster } from "@/src/shared/components/Sonner";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { JetBrains_Mono, SN_Pro, Source_Serif_4 } from "next/font/google";
import { notFound } from "next/navigation";
import { NavigationGuardProvider } from "nextjs-nav-guard";
import { ReactNode } from "react";
import "./globals.css";

const snPro = SN_Pro({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
  adjustFontFallback: false,
  fallback: ["SN Pro Fallback", "sans-serif"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin", "cyrillic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

const metadataByLocale: Record<LocaleCode, Metadata> = {
  [LocaleCode.Ukrainian]: {
    title: "Threedly - 3D моделі для дизайнерів",
    description: "Знайдіть найкращі 3D моделі для ваших проектів",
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

  return (
    <html
      // The locale is "ua", while the language's code is "uk".
      lang={locale === LocaleCode.Ukrainian ? "uk" : locale}
      // The padding keeps anchors and focused elements clear of the fixed header.
      className={`${snPro.variable} ${sourceSerif.variable} ${jetbrainsMono.variable} scroll-pt-24`}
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
                <Toaster />
              </NavigationGuardProvider>
            </NextIntlClientProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
