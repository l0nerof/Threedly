import {
  CATEGORY_SEARCH_WORDS,
  SKIPPED_SEARCH_WORDS,
} from "@/src/business/constants/searchWords";
import type { SearchCategory } from "@/src/business/types/search";

const MAX_WORDS = 6;

const APOSTROPHE = /['’ʼ`]/g;
/** Letters and digits: nothing that a filter would read as its own. */
const WORDS = /[\p{L}\p{N}]+(?:['’`][\p{L}\p{N}]+)*/gu;

/** What a word may end with and still be the same word. */
const ENDINGS = { cyrillic: "[аеєиіїйоуюяь]*", latin: "s?" };

type Word = {
  /** Without the ending: «дивани» and «диван» have the same one. */
  stem: string;
  ending: string;
};

function wordsOf(text: string): string[] {
  return text.normalize("NFC").toLowerCase().match(WORDS) ?? [];
}

function toWord(word: string): Word {
  const ending = /[a-z]/.test(word) ? ENDINGS.latin : ENDINGS.cyrillic;
  const stem = word.replace(new RegExp(`${ending}$`), "");
  const isStemShort = stem.length < 3 || stem.endsWith("s");

  return { stem: isStemShort ? word : stem, ending };
}

/** What is asked for: every word but the short ones, unless there are no other. */
function searchWords(search: string): Word[] {
  const words = [...new Set(wordsOf(search))];
  const telling = words.filter(
    (word) => word.length > 2 && !SKIPPED_SEARCH_WORDS.has(word),
  );

  return (telling.length > 0 ? telling : words).slice(0, MAX_WORDS).map(toWord);
}

const plain = (stem: string) => stem.replace(APOSTROPHE, "");

/** The stems of everything that a category is called. */
function categoryStems({ group, name_en, name_ua, slug }: SearchCategory) {
  const names = [
    name_ua,
    name_en,
    group?.name_ua,
    group?.name_en,
    CATEGORY_SEARCH_WORDS[slug],
  ].join(" ");

  return wordsOf(names)
    .filter((word) => word.length > 2)
    .map((word) => plain(toWord(word).stem));
}

/**
 * The categories that a word names. The whole word counts first: «стіл» is a
 * table, and only while it is being typed the beginning of «стільці» too.
 */
function matchWord({ stem }: Word, categories: SearchCategory[]) {
  const asked = plain(stem);
  const whole = categories.filter((category) =>
    categoryStems(category).includes(asked),
  );
  if (whole.length > 0) return { isWhole: true, matched: whole };

  return {
    isWhole: false,
    matched: categories.filter((category) =>
      categoryStems(category).some(
        (known) =>
          known.startsWith(asked) ||
          // «диванчик», «столик»
          (known.length > 3 && asked.startsWith(known)),
      ),
    ),
  };
}

/** The categories that any of the words name. */
export function matchCategories<Row extends SearchCategory>(
  search: string,
  categories: Row[],
): Row[] {
  const matched = new Set<SearchCategory>(
    searchWords(search).flatMap((word) => matchWord(word, categories).matched),
  );

  return categories.filter((category) => matched.has(category));
}

/**
 * Filters for PostgREST's `or`, one for every word, all of which have to hold:
 * the word is in a model's title, in its description or names its category.
 */
export function modelSearchFilters(
  search: string,
  categories: SearchCategory[],
): string[] {
  const words = searchWords(search);
  // Only signs: no model has them.
  if (words.length === 0) return ["id.is.null"];

  return words.map((word) => {
    const { isWhole, matched } = matchWord(word, categories);
    // The texts are written with different apostrophes.
    const stem = word.stem.replace(APOSTROPHE, ".");
    const wholeWord = `\\m${stem}${word.ending}\\M`;
    const inTitle = isWhole ? wholeWord : stem;
    const inDescription = isWhole ? wholeWord : `\\m${stem}`;

    return [
      `title_ua.imatch.${inTitle}`,
      `title_en.imatch.${inTitle}`,
      `description_ua.imatch.${inDescription}`,
      `description_en.imatch.${inDescription}`,
      ...(matched.length > 0
        ? [`category_id.in.(${matched.map(({ id }) => id).join(",")})`]
        : []),
    ].join(",");
  });
}
