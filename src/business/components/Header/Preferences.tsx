import { localeOptions } from "@/src/business/constants/localeOptions";
import { themeOptions } from "@/src/business/constants/themeOptions";
import { useSwitchLanguage } from "@/src/business/hooks/useSwitchLanguage";
import { Segments } from "@/src/shared/components/Segments";
import { Theme } from "@/src/shared/types/theme";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";

/** The theme and the language, one press each. Only for what opens on a press. */
export function Preferences() {
  const t = useTranslations("Header");
  const locale = useLocale();
  const { setTheme, theme = Theme.SYSTEM } = useTheme();
  const switchLanguage = useSwitchLanguage();

  return (
    <div className="flex flex-col gap-1.5">
      <Segments
        label={t("theme.label")}
        value={theme}
        options={themeOptions.map(({ label, value }) => ({
          value,
          label: t(label),
        }))}
        onChange={setTheme}
      />
      <Segments
        label={t("language.label")}
        value={locale}
        options={localeOptions.map(({ label, value }) => ({
          value,
          label: t(label),
        }))}
        onChange={switchLanguage}
      />
    </div>
  );
}
