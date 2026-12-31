"use client";

import { useSwitchLanguage } from "@/src/business/hooks/useSwitchLanguage";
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

export function LanguageToggle() {
  const locale = useLocale();
  const switchLanguage = useSwitchLanguage();
  const t = useTranslations("Header");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Globe aria-hidden className="size-5" />
          <span className="sr-only">{t("language.toggle")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={locale} onValueChange={switchLanguage}>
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
