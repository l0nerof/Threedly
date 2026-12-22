import { formatFileSize } from "@/src/business/utils/formatFileSize";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { describe, expect, it } from "../fixtures";

describe("formatFileSize", () => {
  it.each([
    [1, "en", "1 kB"],
    [716_001, "en", "717 kB"],
    [999_000, "en", "999 kB"],
    [999_001, "en", "1 MB"],
    [1_843_200, "en", "1.8 MB"],
    [1_843_200, "ua", "1,8 МБ"],
    [52_428_800, "ua", "52,4 МБ"],
  ])("writes %i bytes on a page in %s as %s", (bytes, locale, expected) => {
    expect(formatFileSize(bytes, locale).replace(/\s/g, " ")).toBe(expected);
  });
});

describe("localizedModelText", () => {
  it("reads in the page's language, with the apostrophe that the font draws right", () => {
    const model = {
      description_en: "The maker\u02BCs own desk",
      description_ua: null,
      title_en: "Computer desk",
      title_ua: "Комп\u02BCютерний стіл",
    };

    expect(localizedModelText(model, "ua")).toEqual({
      title: "Комп\u2019ютерний стіл",
      description: null,
    });
    expect(localizedModelText(model, "en")).toEqual({
      title: "Computer desk",
      description: "The maker\u2019s own desk",
    });
  });
});
