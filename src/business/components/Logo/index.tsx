import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import Image from "next/image";

type LogoProps = {
  className?: string;
};

/**
 * The pyramid on a clay tile beside the wordmark. The font size scales both,
 * and the tile tilts when a `group/logo` parent is hovered.
 */
function Logo({ className }: LogoProps) {
  const t = useTranslations("Header");

  return (
    <span
      className={cn(
        "text-foreground inline-flex items-center gap-[0.4em] text-2xl leading-none font-extrabold tracking-tight",
        className,
      )}
    >
      {/* The picture is grey on black: "screen" turns the black into the tile. */}
      <span
        aria-hidden
        className="bg-logo-tile ease-spring relative isolate size-[1.5em] shrink-0 overflow-hidden rounded-[30%] shadow-xs transition-transform duration-500 motion-safe:group-hover/logo:scale-108 motion-safe:group-hover/logo:-rotate-10"
      >
        <Image
          src="/logo.png"
          alt=""
          fill
          sizes="64px"
          loading="eager"
          className="scale-150 mix-blend-screen"
        />
      </span>
      <span className="lowercase">{t("logo")}</span>
    </span>
  );
}

export default Logo;
