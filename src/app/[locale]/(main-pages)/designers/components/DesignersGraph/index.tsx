import DotField from "@/src/business/components/DotField";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import type { Designer } from "@/src/business/types/designer";
import { cn } from "@/src/shared/utils/cn";
import Image from "next/image";

/** Where the nodes stand on the canvas, in shares of it. */
const DESIGNERS = [
  { className: "top-[52%] left-[6%] md:top-[14%] md:left-[38%]" },
  { className: "max-md:hidden md:top-[46%] md:left-[45%]" },
  { className: "max-md:hidden md:top-[74%] md:left-[36%]" },
];
const COVERS = [
  { designer: 0, cover: 0, className: "top-[34%] left-[66%] md:top-[8%]" },
  {
    designer: 0,
    cover: 1,
    className: "top-[60%] left-[74%] md:top-[14%] md:left-[86%]",
  },
  {
    designer: 1,
    cover: 0,
    className: "max-md:hidden md:top-[40%] md:left-[73%]",
  },
  {
    designer: 1,
    cover: 1,
    className: "max-md:hidden md:top-[50%] md:left-[91%]",
  },
  {
    designer: 2,
    cover: 0,
    className: "max-md:hidden md:top-[70%] md:left-[62%]",
  },
  {
    designer: 2,
    cover: 1,
    className: "max-md:hidden md:top-[72%] md:left-[81%]",
  },
];

const NODE =
  "bg-surface-elevated hover:border-primary data-dragged:border-primary absolute touch-none cursor-grab rounded-xl border shadow-md transition-colors select-none data-dragged:z-10 data-dragged:cursor-grabbing";

type DesignersGraphProps = {
  designers: Designer[];
};

/**
 * The first designers of the list wired to their models, like in a node
 * editor. The nodes can be dragged. All of it is in the list below too.
 */
function DesignersGraph({ designers }: DesignersGraphProps) {
  const shown = designers.slice(0, DESIGNERS.length);

  return (
    <DotField
      nodesKey={shown.map(({ id }) => id).join()}
      className="absolute! inset-0 top-14 -z-10"
    >
      <div aria-hidden>
        {shown.map(({ avatar_path, id, username }, index) => (
          <div
            key={id}
            data-node={id}
            className={cn(
              NODE,
              "flex max-w-48 items-center gap-2.5 p-2 pr-3.5",
              DESIGNERS[index].className,
            )}
          >
            <ProfileAvatar
              avatarPath={avatar_path}
              username={username}
              className="size-8 rounded-md"
              sizes="32px"
            />
            <span className="truncate text-sm font-medium">@{username}</span>
          </div>
        ))}
        {COVERS.map(({ className, cover, designer }) => {
          const { covers, id } = shown[designer] ?? {};
          const src = covers?.[cover];

          return (
            src && (
              <div
                key={src}
                data-node={src}
                data-from={id}
                className={cn(
                  NODE,
                  "bg-stage size-14 overflow-clip",
                  className,
                )}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="56px"
                  draggable={false}
                  className="object-cover"
                />
              </div>
            )
          );
        })}
      </div>
    </DotField>
  );
}

export default DesignersGraph;
