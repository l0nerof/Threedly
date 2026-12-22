import type { HeaderSession } from "@/src/business/hooks/useHeaderSession";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

type AccountActionsProps = {
  session: HeaderSession;
  className?: string;
  onNavigate?: () => void;
};

/** Logging in and signing up for guests, adding a model for creators. */
export function AccountActions({
  session,
  className,
  onNavigate,
}: AccountActionsProps) {
  const t = useTranslations("Header");

  if (session.status === "guest") {
    return (
      <>
        <Button asChild variant="outline" className={className}>
          <Link href="/login" onClick={onNavigate}>
            {t("login")}
          </Link>
        </Button>
        <Button asChild className={className}>
          <Link href="/signup" onClick={onNavigate}>
            {t("signup")}
          </Link>
        </Button>
      </>
    );
  }

  if (session.status === "member" && session.profile?.can_upload) {
    return (
      <Button asChild className={className}>
        <Link href="/profile/uploads/new" onClick={onNavigate}>
          <PlusIcon aria-hidden />
          {t("addModel")}
        </Link>
      </Button>
    );
  }

  return null;
}
