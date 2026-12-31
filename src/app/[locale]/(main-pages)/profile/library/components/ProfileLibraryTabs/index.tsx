"use client";

import DesignerCard from "@/src/business/components/DesignerCard";
import { ListItems } from "@/src/business/components/ListPage/ListItems";
import { ListMessage } from "@/src/business/components/ListPage/ListMessage";
import ModelCard from "@/src/business/components/ModelCard";
import type { LocaleCode } from "@/src/business/constants/localization";
import {
  PROFILE_LIBRARY_PAGE_SIZE,
  profileLibraryTabs,
} from "@/src/business/constants/profileConfig";
import type {
  ProfileLibraryPage,
  ProfileLibraryTab,
} from "@/src/business/types/profileLibrary";
import { intlLocale } from "@/src/business/utils/intlLocale";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/Tabs";
import { useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef, useTransition } from "react";
import TrackSheet from "../TrackSheet";

type ProfileLibraryTabsProps = {
  library: ProfileLibraryPage;
  locale: LocaleCode;
};

/** The rows of cards before the first scroll. */
const EAGER_COVERS = 3;

type LibraryListProps = ProfileLibraryTabsProps & {
  /** Whether the next page is on its way. */
  isStale: boolean;
  onPageChange: (page: number) => void;
  totalCount: number;
};

/** The open tab's cards, or what to do while there are none. */
function LibraryList({
  isStale,
  library,
  locale,
  onPageChange,
  totalCount,
}: LibraryListProps) {
  const t = useTranslations("Profile.library");
  const modelTexts = useTranslations("Catalog.resultsArea");
  const designerTexts = useTranslations("Designers.results");
  const list = {
    page: library.current_page,
    totalCount,
    pageSize: PROFILE_LIBRARY_PAGE_SIZE,
    isStale,
    onPageChange,
  };

  if (totalCount === 0) {
    return (
      <ListMessage
        title={t(`empty.${library.active_tab}.title`)}
        description={t(`empty.${library.active_tab}.description`)}
      >
        <Button asChild>
          {library.active_tab === "subscriptions" ? (
            <Link href="/designers">{t("designersCta")}</Link>
          ) : (
            <Link href="/catalog">{t("primaryCta")}</Link>
          )}
        </Button>
      </ListMessage>
    );
  }

  if (library.active_tab === "subscriptions") {
    const page = list.page > 1 ? `&page=${list.page}` : "";

    return (
      <ListItems
        {...list}
        items={library.designers}
        gridClassName="grid gap-3 md:grid-cols-2 md:gap-5 xl:grid-cols-3"
        renderItem={(designer) => (
          <DesignerCard
            designer={designer}
            from={`/profile/library?tab=subscriptions${page}`}
            showPlan
            titleHeadingLevel={2}
          />
        )}
        pageOf={(range) =>
          designerTexts("pageOf", {
            ...range,
            form: pluralForm(range.total, locale),
          })
        }
      />
    );
  }

  return (
    <ListItems
      {...list}
      items={library.models}
      gridClassName="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5"
      renderItem={(model, index) => (
        <ModelCard
          model={model}
          titleHeadingLevel={2}
          imageLoading={index < EAGER_COVERS ? "eager" : "lazy"}
          imageSizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 340px"
        />
      )}
      pageOf={(range) =>
        modelTexts("pageOf", {
          ...range,
          form: pluralForm(range.total, locale),
        })
      }
    />
  );
}

function ProfileLibraryTabs({ library, locale }: ProfileLibraryTabsProps) {
  const t = useTranslations("Profile.library");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const panelRef = useRef<HTMLDivElement>(null);
  const tabCounts = {
    downloaded: library.downloaded_count,
    favoriteModels: library.favorite_count,
    subscriptions: library.followed_count,
  };
  const { format } = new Intl.NumberFormat(intlLocale(locale));

  function navigate(tab: ProfileLibraryTab, page: number) {
    if (
      isPending ||
      (tab === library.active_tab && page === library.current_page)
    )
      return;
    const params = new URLSearchParams(searchParams.toString());
    if (tab === "downloaded") params.delete("tab");
    else params.set("tab", tab);
    if (page === 1) params.delete("page");
    else params.set("page", String(page));
    const query = params.toString();
    startTransition(() =>
      router.push(`${pathname}${query ? `?${query}` : ""}`, { scroll: false }),
    );
  }

  function goToPage(page: number) {
    navigate(library.active_tab, page);
    panelRef.current?.scrollIntoView();
    panelRef.current?.focus({ preventScroll: true });
  }

  return (
    <Tabs
      value={library.active_tab}
      onValueChange={(value) => {
        const tab = profileLibraryTabs.find((item) => item.value === value);
        if (tab) navigate(tab.value, 1);
      }}
      aria-busy={isPending}
      orientation="vertical"
      className="w-full flex-col gap-5"
    >
      <TrackSheet>
        <TabsList
          aria-label={t("title")}
          className="w-full bg-transparent p-0 group-data-[orientation=vertical]/tabs:rounded-none dark:bg-transparent"
        >
          {profileLibraryTabs.map(({ icon: Icon, value }) => (
            <TabsTrigger
              key={value}
              value={value}
              aria-label={`${t(`tabs.${value}`)} ${format(tabCounts[value])}`}
              data-keys={tabCounts[value]}
              disabled={isPending}
              className="hover:bg-muted/50 data-[state=active]:bg-muted group/track h-11 flex-none rounded-none border-0 p-0 transition-colors focus-visible:ring-inset disabled:opacity-100 data-[state=active]:shadow-none!"
            >
              <span className="flex h-full w-(--names) items-center gap-2 border-r px-3 sm:px-4">
                <Icon
                  className="group-data-[state=active]/track:text-primary size-4"
                  aria-hidden
                />
                {t(`tabs.${value}`)}
                <span className="text-muted-foreground ml-auto font-mono text-xs">
                  {format(tabCounts[value])}
                </span>
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </TrackSheet>

      {isPending && (
        <p role="status" className="sr-only">
          {t("loading")}
        </p>
      )}
      {profileLibraryTabs.map(({ value }) => (
        <TabsContent
          key={value}
          value={value}
          ref={value === library.active_tab ? panelRef : undefined}
          // Its links and buttons take the focus, the panel needs none.
          tabIndex={-1}
        >
          {value === library.active_tab && (
            <LibraryList
              isStale={isPending}
              library={library}
              locale={locale}
              onPageChange={goToPage}
              totalCount={tabCounts[value]}
            />
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}

export default ProfileLibraryTabs;
