import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { ArrowRight } from "lucide-react";

type SectionHeadingProps = {
  id?: string;
  title: string;
  /** Where to see more of the same. */
  link?: { href: string; label: string };
};

function SectionHeading({ id, title, link }: SectionHeadingProps) {
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h2 id={id} className="text-2xl sm:text-3xl">
        {title}
      </h2>
      {link && (
        <Button asChild variant="ghost" className="-mr-3.5">
          <Link href={link.href}>
            {link.label}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      )}
    </div>
  );
}

export default SectionHeading;
