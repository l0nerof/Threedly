import { PUBLICATION_TITLE_MAX_LENGTH } from "@/src/business/constants/modelPublicationEditor";

/** What 3D editors call a file that nobody has given a name. */
const NAMELESS =
  /^(без назви|cube|export|mesh|model|object|scene|untitled|модель|сцена)( \d+)?$/i;
/** What an author adds to tell the versions of a file apart. */
const VERSION = /[\s(]+((copy|копія)( \d+)?|final|фінал|v\d+|\d+\))\)?$/i;

/** "modularSofa_v2.glb" is "Modular Sofa": null when the name says nothing. */
export function titleFromFileName(fileName: string): string | null {
  let title = fileName
    .replace(/\.[^.]*$/, "")
    .replace(/(\p{Ll})(?=\p{Lu})/gu, "$1 ")
    .replace(/[\s_.+-]+/g, " ")
    .trim();
  while (VERSION.test(title)) title = title.replace(VERSION, "");
  if (NAMELESS.test(title) || (title.match(/\p{L}/gu)?.length ?? 0) < 2)
    return null;

  return (title.charAt(0).toLocaleUpperCase() + title.slice(1))
    .slice(0, PUBLICATION_TITLE_MAX_LENGTH)
    .trim();
}
