import en from "@/messages/en.json";
import ua from "@/messages/ua.json";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { createTranslator } from "next-intl";
import { describe, expect, it } from "../fixtures";

describe("pluralForm", () => {
  it.each([
    [0, "0 моделей"],
    [1, "1 модель"],
    [3, "3 моделі"],
    [5, "5 моделей"],
    [11, "11 моделей"],
    [21, "21 модель"],
    [112, "112 моделей"],
  ])("counts %i in Ukrainian as %j", (count, text) => {
    const t = createTranslator({
      locale: "ua",
      messages: ua,
      namespace: "Catalog.resultsArea",
    });

    expect(t("count", { count, form: pluralForm(count, "ua") })).toBe(text);
  });

  it.each([
    [0, "0 models"],
    [1, "1 model"],
    [21, "21 models"],
  ])("counts %i in English as %j", (count, text) => {
    const t = createTranslator({
      locale: "en",
      messages: en,
      namespace: "Catalog.resultsArea",
    });

    expect(t("count", { count, form: pluralForm(count, "en") })).toBe(text);
  });
});
