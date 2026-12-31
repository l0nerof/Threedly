import RenderRegion from "@/src/business/components/RenderRegion";
import { CARD, CARD_LINK } from "@/src/business/constants/cards";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import { intlLocale } from "@/src/business/utils/intlLocale";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { pageTitle } from "@/src/business/utils/pageTitle";
import { authHref } from "@/src/business/utils/returnPath";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { ArrowUpRight, Heart, type LucideIcon, UploadIcon } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { fetchProfileOverviewData } from "./actions";
import ProfileError from "./components/ProfileError";
import ProfileHeader from "./components/ProfileHeader";
import QuotaCubes from "./components/QuotaCubes";

type Props = {
  params: Promise<{ locale: string }>;
};

export const generateMetadata = pageTitle("Profile.overview");

type CountCardProps = {
  href: string;
  icon: LucideIcon;
  label: string;
  value: string;
};

/** How many there are, as the way to them. */
function CountCard({ href, icon: Icon, label, value }: CountCardProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "bg-surface relative flex items-center gap-3 rounded-2xl border p-5",
        CARD,
      )}
    >
      <Icon aria-hidden className="text-muted-foreground size-4" />
      <Link href={href} className={cn("text-sm font-medium", CARD_LINK)}>
        {label}
      </Link>
      <span className="ml-auto text-2xl leading-none font-semibold tracking-tight tabular-nums">
        {value}
      </span>
      <ArrowUpRight aria-hidden className="text-muted-foreground size-4" />
    </div>
  );
}

export default async function ProfilePage({ params }: Props) {
  const { locale } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const [t, result] = await Promise.all([
    getTranslations({ locale, namespace: "Profile" }),
    fetchProfileOverviewData(),
  ]);

  if (!result.ok) {
    if (result.error === "unauthorized")
      redirect(`/${locale}${authHref("/login", { next: "/profile" })}`);
    return (
      <ProfileError
        title={t("overview.title")}
        message={t(
          result.error === "timeout"
            ? "overview.loadTimeout"
            : "overview.loadError",
        )}
        retry={{ href: "/profile", label: t("overview.retry") }}
      />
    );
  }

  const { overview } = result;
  const { format } = new Intl.NumberFormat(intlLocale(locale));
  const limit = overview.downloads_limit_monthly;
  const used = overview.downloads_used_this_month;
  const remaining = Math.max(limit - used, 0);

  return (
    <section className="flex flex-col gap-5">
      <ProfileHeader title={t("overview.title")}>
        <Button asChild>
          <Link href="/catalog">{t("overview.primaryCta")}</Link>
        </Button>
      </ProfileHeader>

      <section
        aria-labelledby="quota-title"
        className="bg-surface overflow-hidden rounded-2xl border xl:grid xl:grid-cols-[minmax(0,1fr)_21rem]"
      >
        <QuotaCubes limit={limit} used={used} />
        <div className="flex flex-col gap-5 p-5 xl:col-start-2">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="quota-title" className="text-base">
              {t("overview.quota.title")}
            </h2>
            <p className="text-muted-foreground font-mono text-sm whitespace-nowrap">
              {t("overview.planBadge", {
                plan: PLAN_LABELS[overview.plan_key],
              })}
            </p>
          </div>

          <div
            role="group"
            aria-label={t("overview.stats.remaining.label")}
            className="flex items-end gap-3"
          >
            <span className="text-6xl leading-[0.85] font-semibold tracking-tighter tabular-nums">
              {format(remaining)}
            </span>
            <span className="flex flex-col text-sm">
              <span className="font-medium">
                {t("overview.stats.remaining.label")}
              </span>
              <span className="text-muted-foreground">
                {t("overview.stats.remaining.of", { limit: format(limit) })}
              </span>
            </span>
          </div>
          <p
            role="group"
            aria-label={t("overview.stats.downloads.label")}
            className="text-muted-foreground flex items-center gap-2 text-sm"
          >
            <span aria-hidden className="bg-primary size-2 rounded-xs" />
            {t("overview.stats.downloads.label")}{" "}
            <span className="text-foreground ml-auto font-mono tabular-nums">
              {format(used)}
            </span>
          </p>
          <p className="text-muted-foreground mt-auto max-w-prose border-t pt-4 text-sm text-pretty">
            {t("overview.quota.rules")}
          </p>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-5">
        <CountCard
          href="/profile/uploads"
          icon={UploadIcon}
          label={t("overview.stats.uploads.label")}
          value={format(overview.published_uploads)}
        />
        <CountCard
          href="/profile/library?tab=favoriteModels"
          icon={Heart}
          label={t("overview.stats.favorites.label")}
          value={format(overview.favorite_models)}
        />
      </div>

      <section
        aria-labelledby="continue-title"
        data-region-track
        className="bg-stage relative isolate flex min-h-76 flex-col items-start justify-end gap-2 overflow-clip rounded-2xl border p-5"
      >
        <RenderRegion
          scene="sofas"
          sizes="(min-width: 1024px) 1100px, 100vw"
          regionClassName="h-3/4 w-1/4"
          isRoaming
          className="absolute inset-x-0 top-4 bottom-26 -z-10"
        />
        <h2 id="continue-title" className="text-xl text-balance">
          {t("overview.continue.title")}
        </h2>
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground max-w-md text-sm text-pretty">
            {t("overview.continue.description")}
          </p>
          <Button asChild variant="outline">
            <Link href="/profile/library">{t("overview.continue.cta")}</Link>
          </Button>
        </div>
      </section>
    </section>
  );
}
