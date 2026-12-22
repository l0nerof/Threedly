"use client";

import { downloadModelAction } from "@/src/app/[locale]/(main-pages)/catalog/download-actions";
import {
  modelDownloadErrorKeys,
  modelDownloadQueryKeys,
} from "@/src/business/constants/modelDownload";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { useQueryClient } from "@tanstack/react-query";
import { Download, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type ComponentProps, useRef, useTransition } from "react";
import { toast } from "sonner";

type DownloadModelButtonProps = {
  modelId: string;
  fileId?: string;
  fileName?: string;
  /** What the button itself says after "Download", as in "GLB · 1.8 MB". */
  details?: string;
  className?: string;
  /** Where the button is narrow, it can hide its label and keep the icon. */
  labelClassName?: string;
  size?: ComponentProps<typeof Button>["size"];
  variant?: ComponentProps<typeof Button>["variant"];
};

function DownloadModelButton({
  modelId,
  fileId,
  fileName,
  details,
  className,
  labelClassName,
  size = "sm",
  variant,
}: DownloadModelButtonProps) {
  const t = useTranslations("Downloads");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const requestInFlight = useRef(false);

  function handleDownload() {
    if (requestInFlight.current) return;
    requestInFlight.current = true;

    startTransition(async () => {
      try {
        const result = await downloadModelAction({
          modelId,
          ...(fileId ? { fileId } : {}),
        });

        if (!result.ok) {
          toast.error(t(`errors.${modelDownloadErrorKeys[result.error]}`));
          return;
        }

        const link = document.createElement("a");
        link.href = result.url;
        link.download = "";
        document.body.appendChild(link);
        try {
          link.click();
        } finally {
          link.remove();
        }

        for (const queryKey of modelDownloadQueryKeys) {
          void queryClient.invalidateQueries({ queryKey });
        }
        router.refresh();
      } catch {
        toast.error(t("errors.generic"));
      } finally {
        requestInFlight.current = false;
      }
    });
  }

  const text = details ? t("downloadFile", { name: details }) : t("button");
  const Icon = isPending ? LoaderCircle : Download;

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      disabled={isPending}
      aria-busy={isPending}
      aria-label={
        isPending
          ? t("pending")
          : fileName
            ? t("downloadFile", { name: fileName })
            : text
      }
      onClick={handleDownload}
    >
      <Icon
        className={cn(
          size === "lg" ? "size-5" : "size-4",
          isPending && "motion-safe:animate-spin",
        )}
        aria-hidden
      />
      <span className={labelClassName}>{isPending ? t("pending") : text}</span>
    </Button>
  );
}

export default DownloadModelButton;
