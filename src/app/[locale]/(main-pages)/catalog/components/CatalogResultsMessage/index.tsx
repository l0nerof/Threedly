import type { ReactNode } from "react";

type CatalogResultsMessageProps = {
  art: ReactNode;
  title: string;
  description: string;
  role?: "alert";
  children?: ReactNode;
};

/** Stands where the models would be: a clay figure, what happened, a way on. */
function CatalogResultsMessage({
  art,
  title,
  description,
  role,
  children,
}: CatalogResultsMessageProps) {
  return (
    <div
      role={role}
      className="bg-surface inset-shadow-puff flex flex-col items-center gap-3 rounded-4xl border px-5 py-12 text-center"
    >
      {art}
      <h2 className="mt-4 text-2xl text-balance sm:text-4xl">{title}</h2>
      <p className="text-muted-foreground max-w-md text-balance wrap-anywhere">
        {description}
      </p>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

export default CatalogResultsMessage;
