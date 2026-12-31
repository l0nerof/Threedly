import { cn } from "@/src/shared/utils/cn";
import { type CSSProperties, type ComponentProps, Fragment } from "react";

type ClayProps = {
  /** A clay: a `text-chart-*` class. */
  className: string;
};

/** A rolled coil: its darker underside, the body and the light on it. */
function Coil({
  className,
  d,
  light = d,
  width = 34,
}: ClayProps & { d: string; light?: string; width?: number }) {
  return (
    <g
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path
        d={d}
        strokeWidth={width}
        transform="translate(0 6)"
        className="[stroke:color-mix(in_oklab,currentColor,black_24%)]"
      />
      <path d={d} strokeWidth={width} />
      <path
        d={light}
        strokeWidth={width / 6}
        transform={`translate(${-width / 7} ${-width / 4.5})`}
        className="stroke-white/35"
      />
    </g>
  );
}

function Pebble({
  className,
  cx,
  cy,
  r,
}: ClayProps & { cx: number; cy: number; r: number }) {
  return (
    <g fill="currentColor" className={className}>
      <circle
        cx={cx}
        cy={cy + r / 5}
        r={r}
        className="[fill:color-mix(in_oklab,currentColor,black_24%)]"
      />
      <circle cx={cx} cy={cy} r={r} />
      <circle
        cx={cx - r / 3}
        cy={cy - r / 2.5}
        r={r / 5}
        className="fill-white/40"
      />
    </g>
  );
}

function GroundShadow({
  className,
  cx,
  rx,
}: {
  className?: string;
  cx: number;
  rx: number;
}) {
  return (
    <ellipse
      cx={cx}
      cy={194}
      rx={rx}
      ry={rx / 7}
      style={{ transformOrigin: `${cx}px 194px` }}
      className={cn("fill-black/12 dark:fill-black/40", className)}
    />
  );
}

function Four({ className }: ClayProps) {
  return (
    <>
      <Coil className={className} d="M66 30 L27 106 Q23 116 34 116 H112" />
      <Coil className={className} d="M88 74 V166" />
    </>
  );
}

/** "404" rolled out of clay. The ring hops, and the pebble feels it land. */
export function NotFoundArt() {
  return (
    <svg
      viewBox="0 0 460 206"
      aria-hidden
      className="h-auto w-full max-w-sm overflow-visible sm:max-w-md"
    >
      <GroundShadow cx={88} rx={36} />
      <GroundShadow cx={36} rx={17} />
      <GroundShadow
        cx={230}
        rx={56}
        className="motion-safe:animate-clay-hop-shadow"
      />
      <GroundShadow cx={410} rx={36} />

      <Four className="text-chart-1" />
      <g className="motion-safe:animate-clay-bump">
        <Pebble className="text-chart-4" cx={36} cy={175} r={14} />
      </g>
      <g transform="translate(322 0)">
        <Four className="text-chart-2" />
      </g>
      <g
        style={{ transformOrigin: "230px 190px" }}
        className="motion-safe:animate-clay-hop"
      >
        <Coil
          className="text-chart-3"
          d="M230 31 C262 31 278 60 278 98 C278 136 262 165 230 165 C198 165 182 136 182 98 C182 60 198 31 230 31 Z"
          light="M185 84 C188 54 204 33 228 32"
        />
      </g>
    </svg>
  );
}

const STONE =
  "M30 135 C30 97 60 72 98 72 C140 72 170 98 170 134 C170 164 141 182 100 182 C59 182 30 165 30 135 Z";

/** A puzzled stone for an empty list: it rocks, then hops to look further. */
export function NothingFoundArt() {
  return (
    <svg
      viewBox="0 66 200 140"
      aria-hidden
      className="h-28 w-auto overflow-visible sm:h-32"
    >
      <GroundShadow
        cx={100}
        rx={56}
        className="motion-safe:animate-clay-hop-shadow"
      />
      <g
        style={{ transformOrigin: "100px 190px" }}
        className="motion-safe:animate-clay-hop"
      >
        <g
          fill="currentColor"
          style={{ transformOrigin: "100px 190px" }}
          className="text-chart-2 motion-safe:animate-clay-rock"
        >
          <path
            d={STONE}
            transform="translate(0 8)"
            className="[fill:color-mix(in_oklab,currentColor,black_24%)]"
          />
          <path d={STONE} />
          <ellipse
            cx={64}
            cy={104}
            rx={13}
            ry={8}
            transform="rotate(-38 64 104)"
            className="fill-white/40"
          />
          <text
            x={104}
            y={151}
            textAnchor="middle"
            className="fill-primary-foreground text-6xl font-extrabold"
          >
            ?
          </text>
        </g>
      </g>
    </svg>
  );
}

/** A few lumps, for a category without a figure of its own. */
export function ClayHeapArt({ className }: ClayProps) {
  return (
    <svg viewBox="0 0 200 206" aria-hidden className="size-full">
      <GroundShadow cx={104} rx={60} />
      <Pebble className={className} cx={114} cy={106} r={26} />
      <Pebble className={className} cx={76} cy={148} r={38} />
      <Pebble className={className} cx={140} cy={158} r={29} />
    </svg>
  );
}

/** A moulded block. Its corners are as round as its outline is thick. */
function Block({
  className,
  d,
  round = 24,
}: ClayProps & { d: string; round?: number }) {
  return (
    <g
      fill="currentColor"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth={round}
      className={className}
    >
      <path
        d={d}
        transform={`translate(0 ${round / 4})`}
        className="[fill:color-mix(in_oklab,currentColor,black_24%)] [stroke:color-mix(in_oklab,currentColor,black_24%)]"
      />
      <path d={d} />
    </g>
  );
}

/** In the order they join: the more of them, the faster the metronome. */
const METRONOME_PEBBLES = [
  { clay: "text-chart-3", cx: 262, r: 18, isRight: true },
  { clay: "text-chart-4", cx: 58, r: 15, isRight: false },
  { clay: "text-chart-1", cx: 302, r: 12, isRight: true },
];

/** The point of a sheet that stays put while the sheet moves. */
function pivot(x: number, y: number) {
  return `${x / 3.2}% ${y / 2.06}%`;
}

/**
 * A sheet of the metronome. It moves as a box and not inside a drawing: only
 * boxes move off the main thread.
 */
function Sheet({ children, className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("absolute inset-0", className)} {...props}>
      <svg viewBox="0 0 320 206" className="size-full overflow-visible">
        {children}
      </svg>
    </div>
  );
}

type MetronomeArtProps = ClayProps & {
  /** Seconds between two ticks. */
  beat: number;
  /** How many hop to it, up to three. */
  pebbles: number;
};

/** A metronome with pebbles beside it, which hop when its arm comes to them. */
export function MetronomeArt({ className, beat, pebbles }: MetronomeArtProps) {
  // As on a real one: the higher the weight, the slower the arm.
  const weight = 158 - beat * 72;

  return (
    <div
      aria-hidden
      style={{ "--beat": `${beat}s` } as CSSProperties}
      className="relative aspect-160/103 h-36 [--hop:-24px]"
    >
      <Sheet>
        <GroundShadow cx={160} rx={76} />
        <Block className={className} d="M146 50 H174 L200 164 H120 Z" />
        <path
          d="M154 62 H166 L183 146 H137 Z"
          fill="currentColor"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth={12}
          className={cn(
            className,
            "[fill:color-mix(in_oklab,currentColor,white_26%)] [stroke:color-mix(in_oklab,currentColor,white_26%)]",
          )}
        />
      </Sheet>
      <Sheet
        style={{ transformOrigin: pivot(160, 158) }}
        className="motion-safe:animate-clay-swing -rotate-12"
      >
        <path
          d="M160 158 V18"
          strokeLinecap="round"
          strokeWidth={8}
          className="stroke-foreground"
        />
        <Block
          className="text-chart-3"
          d={`M146 ${weight - 9} H174 L169 ${weight + 9} H151 Z`}
          round={14}
        />
      </Sheet>
      <Sheet>
        <Block className={className} d="M107 168 H213 V174 H107 Z" round={20} />
      </Sheet>
      {METRONOME_PEBBLES.slice(0, pebbles).map(
        ({ clay, cx, r, isRight }, index) => {
          const animationDelay = `${(isRight ? beat : 0) + index * 0.07}s`;

          return (
            <Fragment key={cx}>
              <Sheet
                style={{ transformOrigin: pivot(cx, 194), animationDelay }}
                className="motion-safe:animate-clay-beat-shadow"
              >
                <GroundShadow cx={cx} rx={r * 1.1} />
              </Sheet>
              <Sheet
                style={{ transformOrigin: pivot(cx, 190), animationDelay }}
                className="motion-safe:animate-clay-beat"
              >
                <Pebble className={clay} cx={cx} cy={190 - r * 1.2} r={r} />
              </Sheet>
            </Fragment>
          );
        },
      )}
    </div>
  );
}

const MAKE_ROOM =
  "ease-spring transition-[translate] duration-400 motion-reduce:transition-none";

/**
 * Three pebbles in the empty place for a model. They part for a file that hangs
 * over them: over the nearest `group/drop` with `data-over`.
 */
export function ModelDropArt() {
  return (
    <svg
      viewBox="0 62 200 144"
      aria-hidden
      className="h-28 w-auto overflow-visible sm:h-32"
    >
      <GroundShadow cx={102} rx={66} />
      <g className={cn(MAKE_ROOM, "group-data-over/drop:translate-x-3")}>
        <Pebble className="text-chart-4" cx={138} cy={158} r={30} />
      </g>
      <g className={cn(MAKE_ROOM, "group-data-over/drop:-translate-x-3")}>
        <Pebble className="text-chart-1" cx={74} cy={148} r={38} />
      </g>
      <g className={cn(MAKE_ROOM, "group-data-over/drop:-translate-y-4")}>
        <g className="motion-safe:animate-clay-bump">
          <Pebble className="text-chart-2" cx={119} cy={101} r={26} />
        </g>
      </g>
    </svg>
  );
}

/** A picture frame in the empty place for a cover: its sun hops. */
export function CoverDropArt() {
  return (
    <svg
      viewBox="0 62 200 144"
      aria-hidden
      className="h-28 w-auto overflow-visible sm:h-32"
    >
      <GroundShadow cx={100} rx={70} />
      <Block
        className="text-chart-2"
        d="M44 162 L78 122 L104 150 L122 134 L156 162 Z"
        round={14}
      />
      <g className={cn(MAKE_ROOM, "group-data-over/drop:-translate-y-4")}>
        <g className="motion-safe:animate-clay-bump">
          <Pebble className="text-chart-3" cx={132} cy={106} r={13} />
        </g>
      </g>
      <Coil
        className="text-chart-1"
        d="M34 80 H166 V174 H34 Z"
        light="M34 168 V80 H160"
        width={20}
      />
    </svg>
  );
}

/** A tick that hops for a model in the catalog, and the pebbles that cheer it. */
export function PublishedArt() {
  return (
    <svg
      viewBox="0 0 260 206"
      aria-hidden
      className="h-40 w-auto overflow-visible sm:h-48"
    >
      <GroundShadow cx={34} rx={17} />
      <GroundShadow
        cx={122}
        rx={52}
        className="motion-safe:animate-clay-hop-shadow"
      />
      <GroundShadow cx={226} rx={21} />

      <g className="motion-safe:animate-clay-bump">
        <Pebble className="text-chart-3" cx={34} cy={175} r={14} />
        <Pebble className="text-chart-1" cx={226} cy={171} r={18} />
      </g>
      <g
        style={{ transformOrigin: "122px 190px" }}
        className="motion-safe:animate-clay-hop"
      >
        <Coil
          className="text-chart-4"
          d="M70 116 L112 160 L188 58"
          width={42}
        />
      </g>
    </svg>
  );
}

/** A clay exclamation mark that rocks on its dot, with two crumbs beside it. */
export function UnexpectedArt() {
  return (
    <svg
      viewBox="0 0 200 206"
      aria-hidden
      className="h-44 w-auto overflow-visible sm:h-52"
    >
      <GroundShadow cx={100} rx={32} />
      <GroundShadow cx={154} rx={14} />
      <GroundShadow cx={44} rx={11} />

      <Pebble className="text-chart-2" cx={154} cy={178} r={12} />
      <Pebble className="text-chart-3" cx={44} cy={181} r={9} />
      <g
        style={{ transformOrigin: "100px 190px" }}
        className="motion-safe:animate-clay-rock"
      >
        <Coil className="text-chart-1" d="M100 28 V92" width={42} />
        <Pebble className="text-chart-1" cx={100} cy={162} r={24} />
      </g>
    </svg>
  );
}
