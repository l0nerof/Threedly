import ModelViewer from "@/src/business/components/ModelViewer";
import type { CatalogModel } from "@/src/business/types/catalog";
import Image from "next/image";
import type { ComponentProps } from "react";

type ModelMediaProps = {
  model: Pick<CatalogModel, "cover_image_path" | "preview_model_path">;
  title: string;
} & Pick<ComponentProps<typeof Image>, "fetchPriority" | "loading" | "sizes">;

/** A model to look at from all around, or its cover when it has no 3D view. */
function ModelMedia({ model, title, ...image }: ModelMediaProps) {
  const { cover_image_path, preview_model_path } = model;
  const cover = (
    <Image
      src={cover_image_path}
      alt={title}
      fill
      className={preview_model_path ? "object-contain" : "object-cover"}
      {...image}
    />
  );

  return preview_model_path ? (
    <ModelViewer
      title={title}
      source={preview_model_path}
      cover={cover}
      className="absolute inset-0"
    />
  ) : (
    cover
  );
}

export default ModelMedia;
