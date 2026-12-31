import MotionButton from "@/src/business/components/MotionButton";
import RenderRegion from "@/src/business/components/RenderRegion";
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
    <section aria-labelledby="creators-title" className="container">
      <div
        data-land
        data-region-track
        className="bg-surface relative grid overflow-hidden rounded-2xl border lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
      >
        <div className="bg-studio relative h-64 max-lg:border-b sm:h-96 lg:order-last lg:h-auto lg:border-l">
          <RenderRegion
            scene="lounge"
            sizes="(min-width: 1024px) 760px, 100vw"
            regionClassName="h-3/5 w-2/5"
            restX={0.55}
            restY={0.55}
            isRoaming
            className="absolute inset-0"
          />
          <MotionButton className="absolute top-3 right-3" />
        </div>
        <div className="flex flex-col items-start gap-4 p-6 sm:p-8 lg:p-12">
          <p className="text-muted-foreground font-mono text-sm">
            {t("eyebrow")}
          </p>
          <h2 id="creators-title" className="text-3xl text-balance sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-muted-foreground max-w-prose text-pretty">
            {t("description")}
          </p>
          {!viewer?.can_upload && (
            <p className="text-muted-foreground max-w-prose text-pretty">
              {t("access")}
            </p>
          )}
          {viewer?.can_upload ? (
            <Button asChild size="lg" className="mt-2">
              <Link href="/profile/uploads/new">
                <Plus aria-hidden className="size-5" />
                {t("addModel")}
              </Link>
            </Button>
          ) : (
            !viewer && (
              <Button asChild size="lg" className="mt-2">
                <Link href="/signup">{t("signUp")}</Link>
              </Button>
            )
          )}
        </div>
      </div>
    </section>
  );
}

export default CreatorsCall;
