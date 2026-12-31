"use client";

import { LocaleCode } from "@/src/business/constants/localization";
import { useHeaderCategories } from "@/src/business/hooks/useHeaderCategories";
import { useHeaderSession } from "@/src/business/hooks/useHeaderSession";
import { ariaCurrent } from "@/src/business/utils/ariaCurrent";
import { Link, usePathname } from "@/src/i18n/routing";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/src/shared/components/NavigationMenu";
import { cn } from "@/src/shared/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { navItems } from "../../constants/navItems";
import { LanguageToggle } from "../LanguageToggle";
import Logo from "../Logo";
import { SiteSearch } from "../SiteSearch";
import { ThemeToggle } from "../ThemeToggle";
import { AccountActions } from "./AccountActions";
import { AccountMenu } from "./AccountMenu";
import { CategoryPanel } from "./CategoryPanel";
import { FavoritesMenu } from "./FavoritesMenu";
import { MobileMenu } from "./MobileMenu";

function Header() {
  const t = useTranslations("Header");
  const locale = useLocale();
  const pathname = usePathname();
  const categoryGroups = useHeaderCategories(locale as LocaleCode);
  const session = useHeaderSession();

  return (
    // An open dialog hides the page's scroll bar: the class keeps the bar still.
    <header className="right-scroll-bar-position bg-surface fixed inset-x-0 top-0 z-40 border-b">
      <div className="px-4 sm:px-6 lg:px-9">
        {/* The search has the middle of the bar, or of what is free in it. */}
        <div className="relative flex h-14 items-center gap-3 xl:grid xl:grid-cols-[minmax(max-content,1fr)_minmax(0,45rem)_minmax(max-content,1fr)] xl:gap-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="group/logo focus-visible:ring-ring/50 flex h-11 items-center rounded-lg pr-3 outline-none focus-visible:ring-[3px]"
            >
              <Logo />
            </Link>

            <NavigationMenu
              aria-label={t("nav.label")}
              delayDuration={100}
              className="hidden lg:flex"
            >
              <NavigationMenuList>
                {navItems.map(({ name, link }) => (
                  <NavigationMenuItem key={name}>
                    {link ? (
                      <NavigationMenuLink
                        asChild
                        className={navigationMenuTriggerStyle}
                      >
                        <Link
                          href={link}
                          aria-current={ariaCurrent(pathname, link)}
                        >
                          {t(name)}
                        </Link>
                      </NavigationMenuLink>
                    ) : (
                      <>
                        <NavigationMenuTrigger>{t(name)}</NavigationMenuTrigger>
                        <CategoryPanel groups={categoryGroups} />
                      </>
                    )}
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          <SiteSearch
            className={cn(
              "ml-auto max-xl:-mr-2 xl:mx-auto xl:w-[min(100%,32vw)]",
              // The account takes the place beside it when it loads.
              session.status === "loading" && "max-xl:invisible",
            )}
          />

          {/* As wide as most accounts from the start: the search stays put. */}
          <div className="flex items-center gap-1 xl:min-w-88 xl:justify-end">
            {/* All at once, so that nothing moves when the account loads. */}
            {session.status !== "loading" && (
              <div className="animate-in fade-in flex items-center gap-2 duration-300">
                {session.status === "guest" && (
                  // Members have these in the menu behind their picture.
                  <div className="hidden lg:flex">
                    <LanguageToggle />
                    <ThemeToggle />
                  </div>
                )}
                {session.status === "member" && (
                  // The narrowest phones have no room for it.
                  <FavoritesMenu className="max-[22rem]:hidden" />
                )}
                <div className="hidden items-center gap-2 md:flex">
                  <AccountActions session={session} />
                  {session.status === "member" && (
                    <AccountMenu profile={session.profile} />
                  )}
                </div>
              </div>
            )}
            <MobileMenu categoryGroups={categoryGroups} session={session} />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
