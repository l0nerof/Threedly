import { UnexpectedArt } from "@/src/business/components/ClayArt";
import { ListMessage } from "@/src/business/components/ListPage/ListMessage";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { useTranslations } from "next-intl";
import EditorHeader from "../PublicationEditor/EditorHeader";

type EditorUnavailableProps = {
  /** Of the page that could not open. */
  title: string;
  reason: "loadError" | "loadTimeout" | "noUploadAccess";
  retryHref: string;
};

/** Stands in for the editor, with the ways out. */
function EditorUnavailable({
  title,
  reason,
  retryHref,
}: EditorUnavailableProps) {
  const t = useTranslations("Profile.uploads.editor");
  const errors = useTranslations("Errors");
  const hasNoAccess = reason === "noUploadAccess";

  return (
    <section className="flex flex-col gap-7">
      <EditorHeader title={title} />
      <ListMessage
        role="alert"
        art={<UnexpectedArt />}
        title={hasNoAccess ? t("noAccessTitle") : errors("unexpected.title")}
        description={t(hasNoAccess ? "noAccessDescription" : reason)}
      >
        <Button asChild size="lg">
          {hasNoAccess ? (
            <Link href="/catalog">{errors("toCatalog")}</Link>
          ) : (
            <Link href={retryHref} prefetch={false}>
              {t("retry")}
            </Link>
          )}
        </Button>
      </ListMessage>
    </section>
  );
}

export default EditorUnavailable;
