import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Ref } from "react";

type EditorHeaderProps = {
  ref?: Ref<HTMLHeadingElement>;
  title: string;
};

/** The editor stands without the cabinet's menu: the way back is up here. */
function EditorHeader({ ref, title }: EditorHeaderProps) {
  const t = useTranslations("Profile.uploads.editor");

  return (
    <header className="flex flex-col items-start gap-1">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link href="/profile/uploads">
          <ArrowLeft aria-hidden />
          {t("back")}
        </Link>
      </Button>
      <h1
        ref={ref}
        tabIndex={-1}
        className="text-3xl text-balance outline-none sm:text-4xl"
      >
        {title}
      </h1>
    </header>
  );
}

export default EditorHeader;
