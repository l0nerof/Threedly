import type { HeaderSession } from "@/src/business/hooks/useHeaderSession";
import type { CategoryGroupOption } from "@/src/business/types/category";
import { ariaCurrent } from "@/src/business/utils/ariaCurrent";
import { Link, usePathname } from "@/src/i18n/routing";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/src/shared/components/Accordion";
import { Button } from "@/src/shared/components/Button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/src/shared/components/Sheet";
import { cn } from "@/src/shared/utils/cn";
import { ArrowRightIcon, MenuIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { navItems } from "../../constants/navItems";
import { AccountActions } from "./AccountActions";
import { AccountCard, AccountLinks } from "./AccountPanel";
import { ClayBall } from "./ClayBall";
import { Preferences } from "./Preferences";
import { QuotaMeter } from "./QuotaMeter";

const rowStyle =
  "hover:bg-muted aria-[current]:bg-muted aria-[current]:inset-shadow-pressed focus-visible:ring-ring/50 flex min-h-12 w-full items-center rounded-2xl px-3.5 text-xl font-extrabold tracking-tight transition-colors duration-150 outline-none focus-visible:ring-[3px]";

const groupStyle =
  "bg-surface-elevated hover:border-foreground/25 focus-visible:ring-ring/50 flex min-h-11 items-center gap-2 rounded-2xl border px-3 py-2 text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-[3px]";

type MobileMenuProps = {
  categoryGroups: CategoryGroupOption[];
  session: HeaderSession;
};

/** Below `lg`: everything the header's bar has no room for. */
export function MobileMenu({ categoryGroups, session }: MobileMenuProps) {
  const t = useTranslations("Header");
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const close = () => setIsOpen(false);

  // The editor's leave dialog takes a link's click for itself, so the menu
  // also closes once the page has really changed.
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setIsOpen(false);
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("menu.title")}
          className="lg:hidden"
        >
          <MenuIcon aria-hidden className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="corner"
        showCloseButton={false}
        aria-describedby={undefined}
        className="gap-2 p-2.5"
      >
        <div className="flex items-center justify-between pl-3.5">
          <SheetTitle className="text-lg">{t("menu.title")}</SheetTitle>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label={t("menu.close")}>
              <XIcon aria-hidden className="size-5" />
            </Button>
          </SheetClose>
        </div>

        {/* The padding leaves room for the focus rings of a scrolling box. */}
        <div className="-mx-2.5 -mb-2.5 flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain px-2.5 pt-1 pb-2.5">
          {session.status === "member" && (
            <>
              <AccountCard profile={session.profile} onNavigate={close} />
              <QuotaMeter onNavigate={close} />
              <AccountLinks
                profile={session.profile}
                onNavigate={close}
                className="grid grid-cols-2"
              />
            </>
          )}

          <nav aria-label={t("nav.label")} className="flex flex-col gap-0.5">
            <Link
              href="/"
              onClick={close}
              aria-current={ariaCurrent(pathname, "/")}
              className={rowStyle}
            >
              {t("nav.home")}
            </Link>
            {navItems.map(({ name, link }) =>
              link ? (
                <Link
                  key={name}
                  href={link}
                  onClick={close}
                  aria-current={ariaCurrent(pathname, link)}
                  className={rowStyle}
                >
                  {t(name)}
                </Link>
              ) : (
                <Accordion key={name} type="single" collapsible>
                  <AccordionItem value={name}>
                    <AccordionTrigger
                      className={cn(rowStyle, "py-0 hover:no-underline")}
                    >
                      {t(name)}
                    </AccordionTrigger>
                    <AccordionContent className="grid grid-cols-2 gap-1.5 p-1 pb-2">
                      {categoryGroups.map((group, index) => (
                        <Link
                          key={group.value}
                          href={`/catalog?group=${group.value}`}
                          onClick={close}
                          className={groupStyle}
                        >
                          <ClayBall index={index} />
                          {group.label}
                        </Link>
                      ))}
                      <Link
                        href="/catalog"
                        onClick={close}
                        className={groupStyle}
                      >
                        {t("allCategories")}
                        <ArrowRightIcon
                          aria-hidden
                          className="ml-auto size-4 shrink-0"
                        />
                      </Link>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              ),
            )}
          </nav>

          <div className="border-t pt-3">
            <Preferences />
          </div>
          <div className="flex flex-wrap gap-2 pb-1 empty:hidden">
            <AccountActions
              session={session}
              onNavigate={close}
              className="flex-1"
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
