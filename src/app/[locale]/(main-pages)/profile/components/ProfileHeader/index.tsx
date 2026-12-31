import type { ReactNode } from "react";

type ProfileHeaderProps = {
  title: string;
  description?: string;
  /** What to do here first. */
  children?: ReactNode;
};

/** The title of a page of the cabinet. */
function ProfileHeader({ title, description, children }: ProfileHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        <h1 className="text-2xl text-balance wrap-anywhere sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="text-muted-foreground max-w-prose text-pretty">
            {description}
          </p>
        )}
      </div>
      {children}
    </header>
  );
}

export default ProfileHeader;
