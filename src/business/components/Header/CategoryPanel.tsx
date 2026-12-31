import RenderRegion from "@/src/business/components/RenderRegion";
import { HEADER_FEATURED_CATEGORY_LIMIT } from "@/src/business/constants/header";
import {
  CATALOG_SCENE,
  CATEGORY_SCENES,
} from "@/src/business/constants/scenes";
import type { CategoryGroupOption } from "@/src/business/types/category";
import { Link } from "@/src/i18n/routing";
import { buttonVariants } from "@/src/shared/components/Button";
import {
  NavigationMenuContent,
  NavigationMenuLink,
} from "@/src/shared/components/NavigationMenu";
import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

type CategoryPanelProps = {
  groups: CategoryGroupOption[];
};

/**
 * Every category group with its featured categories, under the header. The
 * models of the category under the pointer stand in a row below them.
 */
export function CategoryPanel({ groups }: CategoryPanelProps) {
  const t = useTranslations("Header");
  const [scene, setScene] = useState(CATALOG_SCENE);
  const show = (...slugs: string[]) => {
    const known = slugs.find((slug) => CATEGORY_SCENES[slug]);
    const next = (known && CATEGORY_SCENES[known]) || CATALOG_SCENE;
    return {
      onPointerEnter: () => setScene(next),
      onFocus: () => setScene(next),
    };
  };

  return (
    <NavigationMenuContent
      data-region-track
      className="max-h-[calc(100dvh-5rem)]"
    >
      {groups.length > 0 && (
        <ul className="columns-4 gap-3 p-3 pb-0 xl:columns-5">
          {groups.map((group) => (
            <li key={group.value} className="break-inside-avoid pb-3">
              <NavigationMenuLink
                asChild
                className="flex min-h-8 items-center px-3 font-semibold pointer-coarse:min-h-11"
              >
                <Link
                  href={`/catalog?group=${group.value}`}
                  {...show(...group.categories.map(({ value }) => value))}
                >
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
                        className="text-muted-foreground hover:text-foreground flex min-h-8 items-center px-3 py-1 pointer-coarse:min-h-11"
                      >
                        <Link
                          href={`/catalog?category=${category.value}`}
                          {...show(category.value)}
                        >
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
      <div className="bg-studio relative isolate h-40 overflow-hidden border-t">
        <RenderRegion
          key={scene}
          scene={scene}
          sizes="1600px"
          regionClassName="h-4/5 w-1/4"
          restX={0.7}
          className="motion-safe:animate-in motion-safe:fade-in absolute inset-0 -z-10 duration-300"
        />
        <NavigationMenuLink
          asChild
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "absolute right-3 bottom-3",
          })}
        >
          <Link href="/catalog" {...show()}>
            {t("allCategories")}
            <ArrowRightIcon aria-hidden />
          </Link>
        </NavigationMenuLink>
      </div>
    </NavigationMenuContent>
  );
}
