import { cn } from "@/src/shared/utils/cn";
import Image from "next/image";

type CoverThumbProps = {
  src: string;
  className?: string;
};

/** A model's cover in a list, beside the title that names it. */
function CoverThumb({ src, className }: CoverThumbProps) {
  return (
    <span
      className={cn(
        "bg-muted relative size-14 shrink-0 overflow-hidden rounded-2xl",
        className,
      )}
    >
      <Image src={src} alt="" fill sizes="56px" className="object-cover" />
    </span>
  );
}

export default CoverThumb;
