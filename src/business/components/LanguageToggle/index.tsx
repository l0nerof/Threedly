"use client";

import { usePathname, useRouter } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/src/shared/components/DropdownMenu";
import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { localeOptions } from "../../constants/localeOptions";

type LanguageToggleProps = {
  /** Shows the current language beside the icon. */
  isLabelled?: boolean;
  className?: string;
};

export function LanguageToggle({
  isLabelled = false,
  className,
}: LanguageToggleProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Header");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={isLabelled ? "outline" : "ghost"}
          size={isLabelled ? "default" : "icon"}
          className={className}
        >
          <Globe aria-hidden className="size-5" />
          <span className="sr-only">{t("language.toggle")}</span>
          {isLabelled && t(`language.${locale}`)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => {
            if (value !== locale) {
              // The query holds the catalog's filters.
              router.replace(pathname + window.location.search, {
                locale: value,
              });
            }
          }}
        >
          {localeOptions.map(({ value, label }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              {t(label)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
