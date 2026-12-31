import ClayPicture from "@/src/business/components/ClayPicture";
import { CARD_LIFT, CARD_LINK } from "@/src/business/constants/clay";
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
import QuotaTray from "./components/QuotaTray";

type Props = {
  params: Promise<{ locale: string }>;
};

export const generateMetadata = pageTitle("Profile.overview");

type CountCardProps = {
  href: string;
  icon: LucideIcon;
  label: string;
  tone: string;
  value: string;
};

/** How many there are, as the way to them. */
function CountCard({ href, icon: Icon, label, tone, value }: CountCardProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "bg-surface inset-shadow-puff relative flex flex-col gap-6 rounded-4xl border p-5 shadow-sm sm:p-6 xl:justify-between",
        CARD_LIFT,
      )}
    >
      <span className="flex items-start justify-between">
        <span
          aria-hidden
          className={cn(
            "rounded-blob inset-shadow-puff grid size-11 place-items-center",
            tone,
          )}
        >
          <Icon className="size-5" />
        </span>
        <ArrowUpRight aria-hidden className="text-muted-foreground size-5" />
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-5xl leading-none font-extrabold tracking-tight">
          {value}
        </span>
        <Link href={href} className={cn("font-semibold", CARD_LINK)}>
          {label}
        </Link>
      </span>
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
    <section className="flex flex-col gap-7">
      <ProfileHeader title={t("overview.title")}>
        <Button asChild size="lg">
          <Link href="/catalog">{t("overview.primaryCta")}</Link>
        </Button>
      </ProfileHeader>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_17rem]">
        <section
          aria-labelledby="quota-title"
          className="bg-surface inset-shadow-puff flex flex-col gap-5 rounded-4xl border p-5 shadow-sm sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 id="quota-title" className="text-2xl">
              {t("overview.quota.title")}
            </h2>
            <p className="text-muted-foreground font-semibold">
              {t("overview.planBadge", {
                plan: PLAN_LABELS[overview.plan_key],
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div
              role="group"
              aria-label={t("overview.stats.remaining.label")}
              className="flex items-end gap-3"
            >
              <span className="text-7xl leading-[0.85] font-extrabold tracking-tighter">
                {format(remaining)}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-semibold">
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
              className="text-muted-foreground"
            >
              {t("overview.stats.downloads.label")}{" "}
              <span className="text-foreground font-extrabold">
                {format(used)}
              </span>
            </p>
          </div>

          <QuotaTray limit={limit} remaining={remaining} />

          <p className="text-muted-foreground max-w-prose text-sm text-pretty">
            {t("overview.quota.rules")}
          </p>
        </section>

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-1">
          <CountCard
            href="/profile/uploads"
            icon={UploadIcon}
            label={t("overview.stats.uploads.label")}
            tone="bg-tone-yellow"
            value={format(overview.published_uploads)}
          />
          <CountCard
            href="/profile/library?tab=favoriteModels"
            icon={Heart}
            label={t("overview.stats.favorites.label")}
            tone="bg-tone-red"
            value={format(overview.favorite_models)}
          />
        </div>
      </div>

      <section
        aria-labelledby="continue-title"
        className="bg-tone-blue inset-shadow-puff relative isolate flex flex-col items-start gap-3 overflow-hidden rounded-4xl border p-5 shadow-sm sm:min-h-56 sm:justify-center sm:p-8"
      >
        <h2 id="continue-title" className="text-2xl text-balance sm:text-3xl">
          {t("overview.continue.title")}
        </h2>
        <p className="max-w-sm text-pretty">
          {t("overview.continue.description")}
        </p>
        <Button asChild variant="outline" className="mt-16 sm:mt-1">
          <Link href="/profile/library">{t("overview.continue.cta")}</Link>
        </Button>
        <div className="absolute -right-2 -bottom-3 -z-10 size-44 sm:top-1/2 sm:right-6 sm:bottom-auto sm:size-64 sm:-translate-y-1/2">
          <ClayPicture
            figure="armchair"
            sizes="(min-width: 640px) 256px, 176px"
          />
        </div>
      </section>
    </section>
  );
}
