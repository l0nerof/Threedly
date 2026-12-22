import type { ClayFigure } from "@/src/business/constants/clay";
import { cn } from "@/src/shared/utils/cn";
import Image from "next/image";

type ClayPictureProps = {
  className?: string;
  figure: ClayFigure;
  /** For the picture that a page opens with. */
  isPriority?: boolean;
  sizes: string;
};

/**
 * A still picture of a clay figure, as decoration: one for each theme, and only
 * the shown one loads. `npm run clay:render` takes them.
 */
function ClayPicture({
  className,
  figure,
  isPriority = false,
  sizes,
}: ClayPictureProps) {
  const fetchPriority = isPriority ? "high" : undefined;

  return (
    <>
      <Image
        src={`/clay/${figure}.webp`}
        alt=""
        fill
        sizes={sizes}
        draggable={false}
        fetchPriority={fetchPriority}
        className={cn("dark:hidden", className)}
      />
      <Image
        src={`/clay/${figure}-dark.webp`}
        alt=""
        fill
        sizes={sizes}
        draggable={false}
        fetchPriority={fetchPriority}
        className={cn("hidden dark:block", className)}
      />
    </>
  );
}

export default ClayPicture;
