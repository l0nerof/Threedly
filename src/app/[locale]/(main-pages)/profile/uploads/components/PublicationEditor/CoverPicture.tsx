import type { PublicationCover } from "@/src/business/hooks/usePublicationCover";
import { Button } from "@/src/shared/components/Button";
import { useTranslations } from "next-intl";
import Image from "next/image";

type CoverPictureProps = {
  alt: string;
  className: string;
  cover: PublicationCover;
  sizes: string;
  src: string;
};

/** The draft's cover, or what is wrong with it. */
function CoverPicture({
  alt,
  className,
  cover,
  sizes,
  src,
}: CoverPictureProps) {
  const t = useTranslations("Profile.uploads.editor");

  if (cover.hasFailed) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center">
        <p className="text-muted-foreground text-sm text-balance">
          {t(cover.isLocal ? "coverBroken" : "coverExpired")}
        </p>
        {!cover.isLocal && (
          <Button
            type="button"
            variant="outline"
            onClick={() => void cover.refresh()}
          >
            {t("refreshCover")}
          </Button>
        )}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      // The address lives for a minute: a closed step may open after that.
      loading="eager"
      sizes={sizes}
      className={className}
      onError={cover.fail}
    />
  );
}

export default CoverPicture;
