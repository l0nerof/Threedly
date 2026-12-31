export const PUBLICATION_TITLE_MAX_LENGTH = 90;
export const PUBLICATION_DESCRIPTION_MAX_LENGTH = 600;

/** A model is described in both languages, whatever the site is read in. */
export const publicationEditorLanguages = [
  {
    key: "ua",
    lang: "uk",
    name: "Українська",
    title: "titleUa",
    titleExample: "Крісло з горіха",
    description: "descriptionUa",
    descriptionExample: "Матеріали, розміри, для яких сцен підходить",
  },
  {
    key: "en",
    lang: "en",
    name: "English",
    title: "titleEn",
    titleExample: "Walnut lounge chair",
    description: "descriptionEn",
    descriptionExample: "Materials, size, the scenes it suits",
  },
] as const;

export const publicationEditorSteps = [
  "file",
  "details",
  "cover",
  "publish",
] as const;

/** What a publication needs, in the order of the steps. */
export const publicationReadinessFields = [
  "source",
  "titleUa",
  "titleEn",
  "category",
  "cover",
] as const;

/** The step that asks for each of them. */
export const PUBLICATION_FIELD_STEPS = {
  source: "file",
  titleUa: "details",
  titleEn: "details",
  category: "details",
  cover: "cover",
} as const satisfies Record<
  (typeof publicationReadinessFields)[number],
  (typeof publicationEditorSteps)[number]
>;

export const PUBLICATION_EDITOR_REQUEST_TIMEOUT_MS = 15_000;
