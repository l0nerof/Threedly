import type {
  publicationEditorSteps,
  publicationReadinessFields,
} from "@/src/business/constants/modelPublicationEditor";
import type { CategoryGroupOption } from "@/src/business/types/category";
import type {
  PublicationEditorData,
  PublicationFailure,
} from "@/src/business/types/modelPublication";

export type PublicationEditorProps = {
  ownerId: string;
  canUpload: boolean;
  categoryGroups: CategoryGroupOption[] | null;
  initial: PublicationEditorData | null;
};
export type PublicationEditorFiles = {
  source: File | null;
  cover: File | null;
};
export type PublicationEditorStep = (typeof publicationEditorSteps)[number];
export type PublicationReadinessField =
  (typeof publicationReadinessFields)[number];
export type PublicationEditorIntent =
  | "save"
  | "publish"
  | "cancel"
  | "delete"
  | "cleanup"
  | "reload";
export type PublicationEditorError = PublicationFailure["error"];
