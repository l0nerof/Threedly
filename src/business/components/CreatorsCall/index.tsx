import ClayWorkshop from "@/src/business/components/ClayWorkshop";
import { fetchViewer } from "@/src/business/queries/viewer";
import { loadOrNull } from "@/src/business/utils/loadOrNull";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";

async function CreatorsCall() {
  const [t, viewer] = await Promise.all([
    getTranslations("CreatorsCall"),
    loadOrNull("the viewer", fetchViewer()),
  ]);

  return (
    <section
      aria-labelledby="creators-title"
      data-land
      className="bg-foreground text-background grid overflow-hidden rounded-4xl [--clay-pebble-shadow:rgb(0_0_0/0.5)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]"
    >
      <ClayWorkshop className="h-54 lg:order-last lg:h-auto" />
      <div className="flex flex-col items-start gap-4 px-5.5 pt-2 pb-7.5 sm:px-8 lg:px-14 lg:py-14">
        <p className="text-background/80 font-semibold">{t("eyebrow")}</p>
        <h2 id="creators-title" className="text-3xl text-balance sm:text-5xl">
          {t("title")}
        </h2>
        <p className="text-background/80 max-w-prose text-pretty sm:text-lg">
          {t("description")}
        </p>
        {!viewer?.can_upload && (
          <p className="text-background/80 max-w-prose text-pretty sm:text-lg">
            {t("access")}
          </p>
        )}
        {viewer?.can_upload ? (
          <Button
            asChild
            size="lg"
            className="focus-visible:ring-background/60 mt-2"
          >
            <Link href="/profile/uploads/new">
              <Plus aria-hidden className="size-5" />
              {t("addModel")}
            </Link>
          </Button>
        ) : (
          !viewer && (
            <Button
              asChild
              size="lg"
              className="focus-visible:ring-background/60 mt-2"
            >
              <Link href="/signup">{t("signUp")}</Link>
            </Button>
          )
        )}
      </div>
    </section>
  );
}

export default CreatorsCall;
