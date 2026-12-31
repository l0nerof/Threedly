import { Link } from "@/src/i18n/routing";
import { useTranslations } from "next-intl";

type ModelBreadcrumbsProps = {
  category: { name: string; slug: string };
};

/** The way back: to the whole catalog or to the model's category. */
function ModelBreadcrumbs({ category }: ModelBreadcrumbsProps) {
  const t = useTranslations("ModelPage.breadcrumbs");
  const links = [
    { href: "/catalog", name: t("catalog") },
    { href: `/catalog?category=${category.slug}`, name: category.name },
  ];

  return (
    <nav aria-label={t("label")}>
      <ol className="text-muted-foreground -mx-1 -my-2 flex flex-wrap items-center text-sm">
        {links.map(({ href, name }, index) => (
          <li key={href} className="flex shrink-0 items-center">
            {index > 0 && <span aria-hidden>/</span>}
            <Link
              href={href}
              className="hover:text-foreground focus-visible:ring-ring/50 flex h-9 items-center rounded-md px-1 underline-offset-4 transition-colors outline-none hover:underline focus-visible:ring-3 pointer-coarse:h-11"
            >
              {name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default ModelBreadcrumbs;
