import { cn } from "@/src/shared/utils/cn";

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
