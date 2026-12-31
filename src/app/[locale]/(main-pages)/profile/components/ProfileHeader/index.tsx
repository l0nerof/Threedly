import MotionButton from "@/src/business/components/MotionButton";
import { cn } from "@/src/shared/utils/cn";
import type { ReactNode } from "react";

type ProfileHeaderProps = {
  title: string;
  description?: string;
  /** What lives behind the title: it takes a whole band then. */
  scene?: ReactNode;
  /** What to do here first. */
  children?: ReactNode;
};

/** The title of a page of the cabinet. */
function ProfileHeader({
  title,
  description,
  scene,
  children,
}: ProfileHeaderProps) {
  return (
    <header
      data-box-track
      className={cn(
        "flex gap-x-8 gap-y-4",
        scene
          ? "bg-studio relative isolate min-h-52 flex-col items-start justify-end overflow-clip rounded-2xl border p-5 sm:p-6"
          : "flex-wrap items-center justify-between",
      )}
    >
      {scene}
      {scene && <MotionButton className="absolute top-3 right-3" />}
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
