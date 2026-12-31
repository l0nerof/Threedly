import ClayWorkshop from "@/src/business/components/ClayWorkshop";
import Logo from "@/src/business/components/Logo";
import { Link } from "@/src/i18n/routing";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";

/** The workshop at work, and the way home. On a phone the form covers its foot. */
async function AuthSlab() {
  const t = await getTranslations("Auth");

  return (
    <header className="bg-logo-tile text-primary-foreground relative flex h-56 flex-col overflow-hidden pb-7 [--clay-pebble-shadow:rgb(0_0_0/0.5)] sm:h-76 lg:sticky lg:top-3 lg:h-[calc(100svh-1.5rem)] lg:self-start lg:rounded-4xl lg:pb-0">
      <Link
        href="/"
        className="group/logo focus-visible:ring-primary-foreground/60 absolute top-3.5 left-3.5 z-10 flex items-center gap-2.5 rounded-full pr-3 outline-none focus-visible:ring-[3px]"
      >
        <span className="bg-primary-foreground/12 group-hover/logo:bg-primary-foreground/22 grid size-11 place-items-center rounded-full transition-colors">
          <ArrowLeft aria-hidden className="size-5" />
        </span>
        <span className="sr-only">{t("backHome")}</span>
        <Logo className="text-inherit" />
      </Link>
      <ClayWorkshop className="min-h-0 flex-1" />
      <div className="hidden flex-col gap-3 px-10 pt-6 pb-10 lg:flex xl:px-14 xl:pb-14">
        <p className="text-4xl leading-none font-extrabold tracking-tight text-balance xl:text-5xl">
          {t("slab.title")}
        </p>
        <p className="text-primary-foreground/80 max-w-prose text-lg text-pretty">
          {t("slab.description")}
        </p>
      </div>
    </header>
  );
}

export default AuthSlab;
