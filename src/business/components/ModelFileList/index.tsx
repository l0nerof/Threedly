import FormatBadge from "@/src/business/components/FormatBadge";
import type { ModelFileSummary } from "@/src/business/types/modelDownload";
import { formatFileSize } from "@/src/business/utils/formatFileSize";
import type { ReactNode } from "react";

type FileDetails = Pick<
  ModelFileSummary,
  "file_name" | "format" | "file_size_bytes" | "is_primary"
>;
type Props<TFile extends FileDetails> = {
  files: TFile[];
  locale: string;
  primaryLabel: string;
  getKey: (file: TFile) => string;
  renderAction: (file: TFile) => ReactNode;
};

export default function ModelFileList<TFile extends FileDetails>({
  files,
  locale,
  primaryLabel,
  getKey,
  renderAction,
}: Props<TFile>) {
  return (
    <ul className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 gap-y-2.5">
      {files.map((file) => (
        // The rows share the columns, so the names start at one line.
        <li
          key={getKey(file)}
          className="bg-surface inset-shadow-puff col-span-full grid grid-cols-subgrid items-center rounded-3xl border py-2.5 pr-2.5 pl-3.5 shadow-xs"
        >
          <FormatBadge format={file.format} />
          <div className="flex flex-col">
            <span className="text-sm font-semibold wrap-anywhere">
              {file.file_name}
            </span>
            <span className="text-muted-foreground text-sm">
              {formatFileSize(file.file_size_bytes, locale)}
              {file.is_primary ? ` · ${primaryLabel}` : null}
            </span>
          </div>
          {renderAction(file)}
        </li>
      ))}
    </ul>
  );
}
