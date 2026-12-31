import { HEADER_FEATURED_CATEGORY_LIMIT } from "@/src/business/constants/header";
import type { CategoryGroupOption } from "@/src/business/types/category";
import { Link } from "@/src/i18n/routing";
import { buttonVariants } from "@/src/shared/components/Button";
import {
  NavigationMenuContent,
  NavigationMenuLink,
} from "@/src/shared/components/NavigationMenu";
import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { ClayBall } from "./ClayBall";

type CategoryPanelProps = {
  groups: CategoryGroupOption[];
};

/** Every category group with its featured categories, under the header. */
export function CategoryPanel({ groups }: CategoryPanelProps) {
  const t = useTranslations("Header");

  return (
    <NavigationMenuContent className="max-h-[calc(100dvh-6.5rem)] p-4">
      {groups.length > 0 && (
        <ul className="columns-4 gap-3 xl:columns-5">
          {groups.map((group, index) => (
            <li key={group.value} className="break-inside-avoid pb-4">
              <NavigationMenuLink
                asChild
                className="flex min-h-9 items-center gap-2.5 px-3 text-base font-extrabold pointer-coarse:min-h-11"
              >
                <Link href={`/catalog?group=${group.value}`}>
                  <ClayBall index={index} />
                  {group.label}
                </Link>
              </NavigationMenuLink>
              <ul>
                {group.categories
                  .filter((category) => category.isFeatured)
                  .slice(0, HEADER_FEATURED_CATEGORY_LIMIT)
                  .map((category) => (
                    <li key={category.value}>
                      <NavigationMenuLink
                        asChild
                        className="text-muted-foreground hover:text-foreground flex min-h-8 items-center py-1.5 pr-3 pl-8.5 pointer-coarse:min-h-11"
                      >
                        <Link href={`/catalog?category=${category.value}`}>
                          {category.label}
                        </Link>
                      </NavigationMenuLink>
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
      <NavigationMenuLink
        asChild
        className={buttonVariants({
          variant: "outline",
          size: "sm",
          className: "mb-1 ml-2.5",
        })}
      >
        <Link href="/catalog">
          {t("allCategories")}
          <ArrowRightIcon aria-hidden />
        </Link>
      </NavigationMenuLink>
    </NavigationMenuContent>
  );
}
