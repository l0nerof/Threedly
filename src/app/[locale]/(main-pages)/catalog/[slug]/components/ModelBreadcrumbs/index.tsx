import { Link } from "@/src/i18n/routing";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

type ModelBreadcrumbsProps = {
  category: { name: string; slug: string };
  title: string;
};

/** The way back: to the whole catalog or to the model's category. */
function ModelBreadcrumbs({ category, title }: ModelBreadcrumbsProps) {
  const t = useTranslations("ModelPage.breadcrumbs");
  const links = [
    { href: "/catalog", name: t("catalog") },
    { href: `/catalog?category=${category.slug}`, name: category.name },
  ];

  return (
    <nav aria-label={t("label")}>
      <ol className="text-muted-foreground flex flex-wrap items-center gap-x-1 text-sm font-medium">
        {links.map(({ href, name }) => (
          <li key={href} className="flex shrink-0 items-center gap-1">
            <Link
              href={href}
              className="text-foreground hover:decoration-primary focus-visible:ring-ring/50 flex h-11 items-center rounded-full px-1.5 font-semibold underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-150 outline-none focus-visible:ring-[3px]"
            >
              {name}
            </Link>
            <ChevronRight className="size-4" aria-hidden />
          </li>
        ))}
        <li aria-current="page" className="min-w-16 flex-1 truncate px-1.5">
          {title}
        </li>
      </ol>
    </nav>
  );
}

export default ModelBreadcrumbs;
