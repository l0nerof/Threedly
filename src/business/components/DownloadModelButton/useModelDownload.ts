import { downloadModelAction } from "@/src/app/[locale]/(main-pages)/catalog/download-actions";
import {
  modelDownloadErrorKeys,
  modelDownloadQueryKeys,
} from "@/src/business/constants/modelDownload";
import {
  downloadsMonthOptions,
  downloadsQueryKeys,
} from "@/src/business/queries/downloads";
import { favoritesQueryKeys } from "@/src/business/queries/favorites";
import type {
  ModelDownloadActionError,
  ModelDownloadRequest,
} from "@/src/business/types/modelDownload";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { authHref, readReturnPath } from "@/src/business/utils/returnPath";
import { useRouter } from "@/src/i18n/routing";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useTransition } from "react";
import { toast } from "sonner";

/** Each download tells about itself in the place of the one before. */
const TOAST_ID = "model-download";

/** Gets a model's file and says what is left of the month's limit. */
export function useModelDownload(request: ModelDownloadRequest) {
  const t = useTranslations("Downloads");
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const requestInFlight = useRef(false);

  async function readMonth() {
    const userId = queryClient.getQueryData<string | null>(
      favoritesQueryKeys.currentUser(),
    );

    return userId
      ? queryClient
          .fetchQuery({ ...downloadsMonthOptions(userId), staleTime: 0 })
          .catch(() => null)
      : null;
  }

  async function showDone() {
    const month = await readMonth();

    toast.success(t("done.title"), {
      id: TOAST_ID,
      description:
        month &&
        t("note.left", {
          left: month.left,
          limit: month.limit,
          form: pluralForm(month.limit, locale),
        }),
      action: {
        label: t("done.library"),
        onClick: () => router.push("/profile/library"),
      },
    });
  }

  function showRefusal(error: ModelDownloadActionError) {
    const wayOn =
      error === "unauthorized"
        ? { label: t("signInShort"), href: loginHref() }
        : error === "plan_required" || error === "quota_exceeded"
          ? { label: t("plans"), href: "/pricing" }
          : null;

    toast.error(t(`errors.${modelDownloadErrorKeys[error]}`), {
      id: TOAST_ID,
      action: wayOn && {
        label: wayOn.label,
        onClick: () => router.push(wayOn.href),
      },
    });
    // The buttons believed that it could be downloaded.
    void queryClient.invalidateQueries({ queryKey: downloadsQueryKeys.root });
  }

  function download() {
    if (requestInFlight.current) return;
    requestInFlight.current = true;

    startTransition(async () => {
      try {
        const result = await downloadModelAction(request);

        if (!result.ok) {
          showRefusal(result.error);
          return;
        }

        openAttachment(result.url);

        for (const queryKey of modelDownloadQueryKeys) {
          void queryClient.invalidateQueries({ queryKey });
        }
        router.refresh();
        await showDone();
      } catch {
        showRefusal("generic");
      } finally {
        requestInFlight.current = false;
      }
    });
  }

  return { download, isPending };
}

function openAttachment(url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = "";
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
  }
}

/** The way to the login and back to the page that is open. */
function loginHref() {
  const { pathname, search } = window.location;

  return authHref("/login", { next: readReturnPath(pathname + search) });
}
