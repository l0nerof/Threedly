import type { MarketplacePlanKey } from "@/src/business/constants/plans";
import type {
  modelDownloadRequestSchema,
  modelFileSummarySchema,
} from "@/src/business/schemas/modelDownload";
import type { Enums } from "@/src/business/types/database.generated";
import type { z } from "zod";

export type ModelDownloadRequest = z.infer<typeof modelDownloadRequestSchema>;

export type ModelDownloadActionError =
  | Exclude<Enums<"model_download_status">, "ok">
  | "invalidRequest"
  | "storageUnavailable"
  | "timeout"
  | "generic";

export type ModelDownloadActionResult =
  | { ok: true; url: string }
  | { ok: false; error: ModelDownloadActionError };

export type ModelFileSummary = z.infer<typeof modelFileSummarySchema>;

export type ModelFilesResult =
  | { ok: true; files: ModelFileSummary[] }
  | { ok: false };

/** What a member has downloaded in this calendar month (UTC). */
export type DownloadsMonth = {
  plan: MarketplacePlanKey;
  limit: number;
  left: number;
  modelIds: (string | null)[];
};

/** What stands between the viewer and a model, if anything. */
export type ModelAccess =
  /** Not read yet, or cannot be read. */
  | { status: "unknown" }
  | { status: "guest" }
  /** The member's own plan does not include the model. */
  | { status: "plan"; plan: MarketplacePlanKey }
  /** Downloaded this month already, so once more is free. */
  | { status: "again" }
  | { status: "left" | "limit"; left: number; limit: number };
