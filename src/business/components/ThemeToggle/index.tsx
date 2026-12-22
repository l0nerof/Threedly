"use client";

import { Button } from "@/src/shared/components/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/src/shared/components/DropdownMenu";
import { Theme } from "@/src/shared/types/theme";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { themeOptions } from "../../constants/themeOptions";

const emptySubscribe = () => () => {};

type ThemeToggleProps = {
  /** Shows the current choice beside the icon. */
  isLabelled?: boolean;
  className?: string;
};

export function ThemeToggle({
  isLabelled = false,
  className,
}: ThemeToggleProps) {
  const { setTheme, theme } = useTheme();
  const t = useTranslations("Header");

  const currentTheme = useSyncExternalStore(
    emptySubscribe,
    () => theme ?? Theme.SYSTEM,
    () => Theme.SYSTEM,
  );
  const currentOption = themeOptions.find(
    ({ value }) => value === currentTheme,
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={isLabelled ? "outline" : "ghost"}
          size={isLabelled ? "default" : "icon"}
          className={className}
        >
          {currentOption && (
            <currentOption.Icon aria-hidden className="size-5" />
          )}
          <span className="sr-only">{t("theme.toggle")}</span>
          {isLabelled && currentOption && t(currentOption.label)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={currentTheme} onValueChange={setTheme}>
          {themeOptions.map(({ label, value, Icon }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <Icon aria-hidden className="text-muted-foreground" />
              {t(label)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
