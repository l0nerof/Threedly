// The clay on the creators' call works on its own. A heap of pebbles drops in,
// builds a piece of furniture, stands and breathes for a while, falls apart and
// starts on the next one. The pointer plays no part in it: the owner's choice.
import { type Body, type PebbleSpec, type PebbleWorld, hit } from "./pebbles";

/** How a pebble is moulded into a figure (see the `clay-pebble` utility). */
export type Form = "cushion" | "back" | "slab" | "dome";

type Piece = {
  /** Which pebble: its index in WORKSHOP_PEBBLES. */
  pebble: number;
  /** Its centre: px from the middle, and px above the ground. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Seconds from the first hop to the moment it lands. */
  lands: number;
  /** What is drawn over what. */
  layer: number;
  /** Degrees. */
  tilt?: number;
  form?: Form;
};

/** A pebble the figure does not need: it waits on the side as it is. */
type Spare = {
  pebble: number;
  x: number;
  /** Centre above the ground when it lies on another one. */
  y?: number;
  tilt?: number;
};

type Figure = {
  /** Which way it falls: -1 left, 0 on the spot, 1 right. */
  topple: number;
  /** Pebbles that can't sit still: they hop in turn (PLAY_TIMES). */
  plays: readonly number[];
  pieces: readonly Piece[];
  spares: readonly Spare[];
};

export const WORKSHOP_PEBBLES: readonly PebbleSpec[] = [
  { r: 50, tone: 1, aspect: 1.32, shape: 0 },
  { r: 38, tone: 2, aspect: 1.25, shape: 1 },
  { r: 28, tone: 3, aspect: 1.15, shape: 2 },
  { r: 24, tone: 4, aspect: 1.1, shape: 3 },
  { r: 31, tone: 4, aspect: 1.2, shape: 0 },
  { r: 20, tone: 3, aspect: 1.2, shape: 1 },
  { r: 17, tone: 1, aspect: 1.15, shape: 2 },
  { r: 23, tone: 2, aspect: 1.1, shape: 3 },
  { r: 15, tone: 3, aspect: 1.2, shape: 0 },
  { r: 19, tone: 1, aspect: 1.25, shape: 1 },
  { r: 14, tone: 4, aspect: 1.1, shape: 2 },
  { r: 26, tone: 2, aspect: 1.2, shape: 3 },
  { r: 16, tone: 2, aspect: 1.15, shape: 0 },
  { r: 21, tone: 4, aspect: 1.15, shape: 1 },
  { r: 13, tone: 1, aspect: 1.1, shape: 3 },
  { r: 18, tone: 3, aspect: 1.2, shape: 2 },
];

/** The box the figures are drawn for; the ground is `inset` above its edge. */
export const WORKSHOP_SIZE = { width: 500, height: 300, inset: 16 };

// Each figure wears its category's clay: a red sofa, a blue chair, a yellow
// table, a green lamp. Pieces are listed in the order they land.

const SOFA: Figure = {
  topple: 0,
  plays: [3, 5, 13, 7, 3],
  pieces: [
    { pebble: 8, x: -112, y: 13, w: 38, h: 28, lands: 0.5, layer: 2 },
    { pebble: 15, x: 112, y: 13, w: 38, h: 28, lands: 0.57, layer: 2 },
    {
      pebble: 6,
      x: -56,
      y: 60,
      w: 134,
      h: 62,
      lands: 0.8,
      layer: 3,
      form: "cushion",
    },
    {
      pebble: 14,
      x: 56,
      y: 60,
      w: 134,
      h: 62,
      lands: 0.91,
      layer: 3,
      form: "cushion",
    },
    {
      pebble: 0,
      x: -60,
      y: 116,
      w: 142,
      h: 116,
      lands: 1.16,
      layer: 1,
      tilt: -2,
      form: "cushion",
    },
    {
      pebble: 9,
      x: 60,
      y: 116,
      w: 142,
      h: 116,
      lands: 1.27,
      layer: 1,
      tilt: 2,
      form: "cushion",
    },
    {
      pebble: 1,
      x: -140,
      y: 70,
      w: 66,
      h: 106,
      lands: 1.5,
      layer: 4,
      tilt: 1,
      form: "back",
    },
    {
      pebble: 11,
      x: 140,
      y: 70,
      w: 66,
      h: 106,
      lands: 1.59,
      layer: 4,
      tilt: -1,
      form: "back",
    },
    {
      pebble: 3,
      x: -86,
      y: 110,
      w: 58,
      h: 52,
      lands: 1.98,
      layer: 5,
      tilt: -14,
    },
    {
      pebble: 5,
      x: 88,
      y: 106,
      w: 48,
      h: 42,
      lands: 2.16,
      layer: 5,
      tilt: 12,
    },
  ],
  spares: [
    { pebble: 4, x: -214 },
    { pebble: 12, x: -184, tilt: 6 },
    { pebble: 7, x: -222, y: 74, tilt: -8 },
    { pebble: 2, x: 214 },
    { pebble: 13, x: 210, y: 68, tilt: 5 },
    { pebble: 10, x: 184, tilt: -6 },
  ],
};

const CHAIR: Figure = {
  topple: -1,
  plays: [3, 12, 13, 15, 3],
  pieces: [
    { pebble: 6, x: -54, y: 17, w: 36, h: 34, lands: 0.5, layer: 2 },
    { pebble: 9, x: 70, y: 17, w: 36, h: 34, lands: 0.57, layer: 2 },
    { pebble: 2, x: -52, y: 52, w: 38, h: 44, lands: 0.78, layer: 2 },
    { pebble: 5, x: 68, y: 52, w: 38, h: 44, lands: 0.86, layer: 2 },
    {
      pebble: 11,
      x: 8,
      y: 97,
      w: 166,
      h: 54,
      lands: 1.18,
      layer: 3,
      form: "cushion",
    },
    {
      pebble: 1,
      x: -62,
      y: 172,
      w: 68,
      h: 150,
      lands: 1.5,
      layer: 1,
      tilt: -7,
      form: "back",
    },
    {
      pebble: 3,
      x: -14,
      y: 142,
      w: 58,
      h: 52,
      lands: 1.94,
      layer: 4,
      tilt: -12,
    },
  ],
  spares: [
    { pebble: 0, x: -186 },
    { pebble: 12, x: -172, y: 98, tilt: 8 },
    { pebble: 8, x: -122 },
    { pebble: 4, x: 176 },
    { pebble: 13, x: 170, y: 72, tilt: -4 },
    { pebble: 7, x: 222 },
    { pebble: 15, x: 222, y: 57, tilt: 6 },
    { pebble: 10, x: 134 },
    { pebble: 14, x: -232 },
  ],
};

const TABLE: Figure = {
  topple: 0,
  plays: [4, 14, 15, 8, 14],
  pieces: [
    { pebble: 7, x: -104, y: 16, w: 62, h: 36, lands: 0.5, layer: 2 },
    { pebble: 12, x: 104, y: 16, w: 62, h: 36, lands: 0.57, layer: 2 },
    { pebble: 0, x: -104, y: 50, w: 54, h: 44, lands: 0.76, layer: 2 },
    { pebble: 9, x: 104, y: 50, w: 54, h: 44, lands: 0.83, layer: 2 },
    { pebble: 1, x: -104, y: 85, w: 50, h: 44, lands: 1, layer: 2 },
    { pebble: 11, x: 104, y: 85, w: 50, h: 44, lands: 1.07, layer: 2 },
    {
      pebble: 2,
      x: 0,
      y: 124,
      w: 306,
      h: 46,
      lands: 1.4,
      layer: 4,
      form: "slab",
    },
    { pebble: 5, x: 62, y: 162, w: 46, h: 38, lands: 1.72, layer: 6 },
    { pebble: 6, x: -56, y: 170, w: 54, h: 54, lands: 1.8, layer: 6 },
    { pebble: 14, x: 62, y: 190, w: 26, h: 24, lands: 2, layer: 5 },
    {
      pebble: 3,
      x: -84,
      y: 204,
      w: 42,
      h: 38,
      lands: 2.06,
      layer: 4,
      tilt: -16,
    },
    {
      pebble: 13,
      x: -28,
      y: 206,
      w: 40,
      h: 36,
      lands: 2.12,
      layer: 4,
      tilt: 14,
    },
    { pebble: 4, x: -56, y: 222, w: 68, h: 62, lands: 2.24, layer: 5 },
  ],
  spares: [
    { pebble: 15, x: -206 },
    { pebble: 8, x: 200 },
    { pebble: 10, x: 226 },
  ],
};

const LAMP: Figure = {
  topple: 1,
  plays: [4, 13, 14, 10, 4],
  pieces: [
    { pebble: 1, x: 0, y: 17, w: 128, h: 36, lands: 0.5, layer: 1 },
    { pebble: 9, x: 0, y: 47, w: 46, h: 36, lands: 0.74, layer: 2 },
    { pebble: 5, x: 0, y: 74, w: 40, h: 34, lands: 0.92, layer: 2 },
    { pebble: 7, x: 0, y: 101, w: 38, h: 34, lands: 1.08, layer: 2 },
    { pebble: 6, x: 0, y: 127, w: 36, h: 32, lands: 1.22, layer: 2 },
    { pebble: 2, x: 0, y: 152, w: 64, h: 58, lands: 1.38, layer: 3 },
    {
      pebble: 4,
      x: 0,
      y: 206,
      w: 204,
      h: 122,
      lands: 1.86,
      layer: 4,
      form: "dome",
    },
  ],
  spares: [
    { pebble: 0, x: -182 },
    { pebble: 13, x: -166, y: 104, tilt: 6 },
    { pebble: 12, x: -208, y: 98, tilt: -8 },
    { pebble: 8, x: -114 },
    { pebble: 3, x: 160 },
    { pebble: 11, x: 208 },
    { pebble: 15, x: 204, y: 62, tilt: 4 },
    { pebble: 10, x: 124 },
    { pebble: 14, x: 160, y: 56 },
  ],
};

const FIGURES: readonly Figure[] = [SOFA, CHAIR, TABLE, LAMP];

/* ---------- timing (s) ---------- */

/** The work goes on once the heap has been quiet this long… */
const QUIET_TIME = 0.16;
/** …or after this long, whatever still rolls. */
const FALL_LIMIT = 2.6;
/** Spare pebbles clear the ground first, together. */
const SPARE_LANDS = 0.42;
const SPARE_STEP = 0.02;
const FINISH_TIME = 0.3;
const STAND_TIME = 3.7;
/** While it stands, a pebble hops and another answers; then the next two. */
const PLAY_TIMES = [0.5, 0.74, 1.7, 1.96, 2.9];
/** The figure ducks before it falls apart. */
const BRACE_TIME = 0.2;
const MAX_FRAME = 1 / 24;

/* ---------- the feel, in px at scale 1 ---------- */

/** Hops are floatier than falls, so the eye can follow each piece. */
const HOP_GRAVITY = 1900;
const HOP_LIFT = 26;
const WOBBLE_STIFFNESS = 210;
const WOBBLE_DAMPING = 10;
const WOBBLE_KICK = 0.85;
const BREATH = 0.018;
const LEAN = 0.014;
const BRACE = 0.13;
/** Slower than this (px/s) a pebble in the heap counts as lying. */
const QUIET_SPEED = 90;
/** Falling apart: how fast it pops up, and how much more from the top. */
const POP = 420;
const POP_HEIGHT = 220;
/** Pieces fly outwards and spares inwards, so the clay gets mixed. */
const SPREAD = 130;
/** Loose pebbles are drawn in front of the figure they have not joined yet. */
const LOOSE_LAYER = 20;

/** Where the figures stand: px in the box, and how large they are drawn. */
export type Stage = { middle: number; ground: number; scale: number };

/** What a pebble's element looks like, apart from its transform. */
export type Shape = {
  w: number;
  h: number;
  layer: number;
  form: Form | null;
};

type Place = Shape & {
  x: number;
  y: number;
  angle: number;
  lands: number;
  isSpare: boolean;
};

type Hop = {
  start: number;
  duration: number;
  x: number;
  y: number;
  angle: number;
  sx: number;
  sy: number;
  vy: number;
  /** When it starts to come down: until then it is over the heap. */
  turnsAt: number;
  isOver: boolean;
};

type Phase = "falling" | "building" | "standing" | "bracing";

/** Leads the pebbles of one world through the figures, over and over. */
export class Workshop {
  private readonly world: PebbleWorld;
  private readonly stage: Stage;
  /** Called when a pebble's box, form or layer changes. */
  private readonly mould: (pebble: number, shape: Shape) => void;
  /** Each pebble as it is when nobody holds it. */
  private readonly loose: { w: number; h: number; drop: number }[];
  private readonly hops = new Map<number, Hop>();
  private places: Place[] = [];
  private figure: number;
  private phase: Phase = "falling";
  /** Seconds in this phase. */
  private clock = 0;
  /** Seconds the fallen heap has been quiet. */
  private quiet = 0;
  /** How many of the figure's plays have been played. */
  private played = 0;
  /** Seconds the figure has been breathing. */
  private breath = 0;
  /** The whole figure gives a little under every landing. */
  private squash = 0;
  private squashV = 0;

  constructor(
    world: PebbleWorld,
    stage: Stage,
    mould: (pebble: number, shape: Shape) => void,
    figure = 0,
  ) {
    this.world = world;
    this.stage = stage;
    this.mould = mould;
    this.figure = figure;
    this.loose = world.bodies.map(({ w, h, drop }) => ({ w, h, drop }));
    world.bodies.forEach((_, index) =>
      this.mould(index, this.looseShape(index)),
    );
  }

  /** Which figure is being built or standing. */
  get current() {
    return this.figure;
  }

  /** The finished figure at once: a still frame, or a box of a new size. */
  show() {
    this.places = this.placesOf(this.figure);
    this.world.bodies.forEach((body, index) => {
      const place = this.places[index];
      if (!place) return;
      this.take(body, index, place);
      this.mould(index, place);
      this.hold(body, place);
    });
    this.enter("standing");
  }

  advance(dt: number) {
    const step = Math.min(dt, MAX_FRAME);
    this.clock += step;
    this.world.advance(step);
    if (this.phase === "falling") {
      this.quiet = this.isQuiet() ? this.quiet + step : 0;
      if (this.quiet > QUIET_TIME || this.clock > FALL_LIMIT) this.begin();
      return;
    }
    if (this.phase === "standing") this.play();
    this.give(step);
    this.world.bodies.forEach((body, index) => this.move(body, index));
    if (this.phase === "building" && this.isBuilt()) this.enter("standing");
    if (this.phase === "standing" && this.clock > STAND_TIME)
      this.enter("bracing");
    if (this.phase === "bracing" && this.clock > BRACE_TIME) this.letGo();
  }

  private enter(phase: Phase) {
    this.phase = phase;
    this.clock = 0;
    this.quiet = 0;
    this.played = 0;
  }

  /** Everything has dropped and only shuffles into place, if that. */
  private isQuiet() {
    const limit = QUIET_SPEED * Math.sqrt(this.stage.scale);
    return this.world.bodies.every(
      ({ active, vx, vy }) => active && Math.hypot(vx, vy) < limit,
    );
  }

  /** The standing figure's next hop, when it is time for one. */
  private play() {
    const at = PLAY_TIMES[this.played];
    if (at === undefined || this.clock < at) return;
    const index = FIGURES[this.figure]?.plays[this.played] ?? -1;
    this.played += 1;
    const body = this.world.bodies[index];
    const place = this.places[index];
    if (body && place && !this.hops.has(index)) this.launch(body, index, place);
  }

  private begin() {
    this.places = this.placesOf(this.figure);
    this.hops.clear();
    this.breath = 0;
    this.squash = 0;
    this.squashV = 0;
    this.enter("building");
  }

  private isBuilt() {
    const last = Math.max(...this.places.map(({ lands }) => lands));
    return (
      this.clock > last + FINISH_TIME &&
      this.hops.size === 0 &&
      this.world.bodies.every(({ held }) => held)
    );
  }

  /** The figure as one soft body: it gives under landings, breathes, ducks. */
  private give(dt: number) {
    let target = 0;
    if (this.phase === "standing") {
      this.breath += dt;
      target = Math.sin(this.breath * 2.5) * BREATH;
    } else if (this.phase === "bracing") {
      target = BRACE;
    }
    // Ducking is quicker than wobbling.
    const stiffness = WOBBLE_STIFFNESS * (this.phase === "bracing" ? 2.2 : 1);
    this.squashV +=
      (stiffness * (target - this.squash) - WOBBLE_DAMPING * this.squashV) * dt;
    this.squash += this.squashV * dt;
  }

  private move(body: Body, index: number) {
    const place = this.places[index];
    if (!place) return;
    const hop = this.hops.get(index);
    if (hop) this.fly(body, index, place, hop);
    else if (body.held) this.hold(body, place);
    else if (this.clock >= place.lands - this.hopTo(body, place).duration)
      this.launch(body, index, place);
  }

  /** Where a held piece is right now, with the give of the whole figure. */
  private spot(place: Place) {
    const { middle, ground } = this.stage;
    // Spares keep their distance: next to them is the edge of the card.
    if (place.isSpare)
      return {
        x: middle + place.x,
        y: ground - place.y * (1 - this.squash),
      };
    const lean = Math.sin(this.breath * 1.9) * LEAN * Math.min(this.breath, 1);
    return {
      x: middle + place.x * (1 + this.squash * 0.45) + place.y * lean,
      y: ground - place.y * (1 - this.squash),
    };
  }

  private hold(body: Body, place: Place) {
    const { x, y } = this.spot(place);
    body.x = x;
    body.y = y;
    body.angle = place.angle;
    body.sx = 1 + this.squash * 0.45;
    body.sy = 1 - this.squash;
  }

  /** The throw that carries a pebble from where it is to its place. */
  private hopTo(body: Body, place: Place) {
    const { middle, ground, scale } = this.stage;
    const gravity = HOP_GRAVITY * scale;
    const fromY = body.y + (body.held ? 0 : body.drop);
    const toY = ground - place.y;
    const reach = Math.abs(middle + place.x - body.x);
    const top = Math.min(fromY, toY) - HOP_LIFT * scale - reach * 0.08;
    const rise = Math.sqrt((2 * (fromY - top)) / gravity);
    return {
      gravity,
      rise,
      duration: rise + Math.sqrt((2 * (toY - top)) / gravity),
    };
  }

  /** Nobody but the workshop moves a taken pebble; it is drawn in its new box. */
  private take(body: Body, index: number, place: Place) {
    const wasW = body.w * body.sx;
    const wasH = body.h * body.sy;
    if (!body.held) body.y += body.drop;
    body.active = true;
    body.held = true;
    body.drop = 0;
    body.spin = 0;
    body.w = place.w;
    body.h = place.h;
    body.sx = wasW / place.w;
    body.sy = wasH / place.h;
  }

  private launch(body: Body, index: number, place: Place) {
    const { gravity, rise, duration } = this.hopTo(body, place);
    this.take(body, index, place);
    // Still over the heap until it is on its way down.
    this.mould(index, { ...place, layer: LOOSE_LAYER + place.layer });
    this.hops.set(index, {
      start: this.clock,
      duration,
      x: body.x,
      y: body.y,
      angle: Math.atan2(Math.sin(body.angle), Math.cos(body.angle)),
      sx: body.sx,
      sy: body.sy,
      vy: -gravity * rise,
      turnsAt: rise,
      isOver: false,
    });
  }

  private fly(body: Body, index: number, place: Place, hop: Hop) {
    const gravity = HOP_GRAVITY * this.stage.scale;
    const t = Math.min(this.clock - hop.start, hop.duration);
    const share = t / hop.duration;
    const eased = share * share * (3 - 2 * share);
    const target = this.spot(place);
    const nominalY = this.stage.ground - place.y;
    body.vx = (target.x - hop.x) / hop.duration;
    body.vy = hop.vy + gravity * t;
    body.x = hop.x + (target.x - hop.x) * share;
    // The place itself moves while the figure wobbles.
    body.y =
      hop.y +
      hop.vy * t +
      (gravity * t * t) / 2 +
      (target.y - nominalY) * share;
    body.angle = hop.angle + (place.angle - hop.angle) * eased;
    body.sx = hop.sx + (1 - hop.sx) * eased;
    body.sy = hop.sy + (1 - hop.sy) * eased;
    if (!hop.isOver && t >= hop.turnsAt) {
      hop.isOver = true;
      this.mould(index, place);
    }
    if (t >= hop.duration) this.land(body, index, place);
  }

  private land(body: Body, index: number, place: Place) {
    const { scale } = this.stage;
    this.hops.delete(index);
    body.squash = 0;
    body.squashV = 0;
    hit(body, 0, -1, (body.vy / Math.sqrt(scale)) * 0.8);
    body.vx = 0;
    body.vy = 0;
    this.hold(body, place);
    if (place.isSpare) return;
    const size = (place.w * place.h) / (scale * scale * 142 * 116);
    this.squashV += WOBBLE_KICK * Math.sqrt(Math.min(size, 1));
  }

  /** Everything at once: the figure pops and its clay falls into a heap. */
  private letGo() {
    const { scale } = this.stage;
    const topple = FIGURES[this.figure]?.topple ?? 0;
    const pace = Math.sqrt(scale);
    this.hops.clear();
    this.world.bodies.forEach((body, index) => {
      const place = this.places[index];
      const loose = this.loose[index];
      if (!place || !loose) return;
      const height = place.y / (scale * 220);
      const side = place.x / (scale * 140);
      body.held = false;
      body.grounded = false;
      body.firm = 0.3;
      body.sx *= body.w / loose.w;
      body.sy *= body.h / loose.h;
      body.w = loose.w;
      body.h = loose.h;
      body.drop = loose.drop;
      body.y -= loose.drop;
      const spread = place.isSpare ? -SPREAD : SPREAD;
      body.vx = (side * spread + topple * height * 260) * pace;
      body.vy = -(POP + POP_HEIGHT * height) * pace;
      body.spin = (side + topple * height) * 3 + ((index % 3) - 1) * 1.2;
      this.mould(index, {
        ...this.looseShape(index),
        layer: LOOSE_LAYER + place.layer,
      });
    });
    this.figure = (this.figure + 1) % FIGURES.length;
    this.enter("falling");
  }

  private looseShape(index: number): Shape {
    const { w, h } = this.loose[index] ?? { w: 0, h: 0 };
    return { w, h, layer: LOOSE_LAYER + index, form: null };
  }

  private placesOf(at: number): Place[] {
    const { scale } = this.stage;
    const figure = FIGURES[at];
    const places: Place[] = [];
    if (!figure) return places;
    for (const piece of figure.pieces) {
      places[piece.pebble] = {
        x: piece.x * scale,
        y: piece.y * scale,
        w: piece.w * scale,
        h: piece.h * scale,
        angle: ((piece.tilt ?? 0) * Math.PI) / 180,
        layer: piece.layer,
        form: piece.form ?? null,
        lands: piece.lands,
        isSpare: false,
      };
    }
    figure.spares.forEach((spare, order) => {
      const loose = this.loose[spare.pebble];
      if (!loose) return;
      places[spare.pebble] = {
        x: spare.x * scale,
        y: spare.y === undefined ? loose.h / 2 : spare.y * scale,
        w: loose.w,
        h: loose.h,
        angle: ((spare.tilt ?? 0) * Math.PI) / 180,
        layer: spare.y === undefined ? 2 : 1,
        form: null,
        lands: SPARE_LANDS + order * SPARE_STEP,
        isSpare: true,
      };
    });
    return places;
  }
}
