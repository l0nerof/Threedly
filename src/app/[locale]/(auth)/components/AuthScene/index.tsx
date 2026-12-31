import Logo from "@/src/business/components/Logo";
import MotionButton from "@/src/business/components/MotionButton";
import { Link } from "@/src/i18n/routing";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import AuthRoom from "./AuthRoom";

/** A room that is being rendered beside the form, and the way home. */
async function AuthScene() {
  const t = await getTranslations("Auth");

  return (
    <header
      data-region-track
      className="bg-studio relative isolate h-56 overflow-clip border-b sm:h-76 lg:sticky lg:top-0 lg:h-svh lg:self-start lg:border-r lg:border-b-0"
    >
      <AuthRoom />
      <div className="absolute inset-x-4 top-4 flex items-center justify-between">
        <Link
          href="/"
          className="group/logo bg-control shadow-control hover:border-foreground/35 hover:bg-control-hover focus-visible:ring-ring/50 flex h-11 items-center gap-2.5 rounded-xl border pr-3.5 pl-3 transition-colors outline-none focus-visible:ring-3"
        >
          <ArrowLeft aria-hidden className="text-muted-foreground size-4" />
          <span className="sr-only">{t("backHome")}</span>
          <Logo className="text-lg" />
        </Link>
        <MotionButton />
      </div>
      <div className="absolute inset-x-0 bottom-0 hidden flex-col gap-2 p-10 lg:flex">
        <p className="text-2xl font-semibold tracking-tight text-balance">
          {t("slab.title")}
        </p>
        <p className="text-muted-foreground max-w-md text-pretty">
          {t("slab.description")}
        </p>
      </div>
    </header>
  );
}

export default AuthScene;
