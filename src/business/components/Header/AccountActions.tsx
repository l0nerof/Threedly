import type { HeaderSession } from "@/src/business/hooks/useHeaderSession";
import { useReturnPath } from "@/src/business/hooks/useReturnPath";
import { authHref } from "@/src/business/utils/returnPath";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

type GuestActionsProps = {
  className?: string;
  onNavigate?: () => void;
};

/** Both lead back to the page that is open. */
function GuestActions({ className, onNavigate }: GuestActionsProps) {
  const t = useTranslations("Header");
  const next = useReturnPath();

  return (
    <>
      <Button asChild variant="ghost" className={className}>
        <Link href={authHref("/login", { next })} onClick={onNavigate}>
          {t("login")}
        </Link>
      </Button>
      <Button asChild variant="outline" className={className}>
        <Link href={authHref("/signup", { next })} onClick={onNavigate}>
          {t("signup")}
        </Link>
      </Button>
    </>
  );
}

type AccountActionsProps = GuestActionsProps & { session: HeaderSession };

/** Logging in and signing up for guests, adding a model for creators. */
export function AccountActions({
  session,
  className,
  onNavigate,
}: AccountActionsProps) {
  const t = useTranslations("Header");

  if (session.status === "guest") {
    return <GuestActions className={className} onNavigate={onNavigate} />;
  }

  if (session.status === "member" && session.profile?.can_upload) {
    return (
      <Button asChild variant="outline" className={className}>
        <Link href="/profile/uploads/new" onClick={onNavigate}>
          <PlusIcon aria-hidden />
          {t("addModel")}
        </Link>
      </Button>
    );
  }

  return null;
}
