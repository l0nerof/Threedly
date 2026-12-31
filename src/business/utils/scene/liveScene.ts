import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";
import {
  hasGraphicsCard,
  pixelRatioFor,
} from "@/src/business/utils/stage/graphics";
import type { StageColors } from "@/src/business/utils/stage/looks";
import type { Object3D } from "three";
import { BucketRun } from "./buckets";
import {
  type SceneCamera,
  type SceneFacts,
  type ScenePlace,
  SceneStage,
} from "./sceneStage";

type Point = { x: number; y: number };
type Orbit = { azimuth: number; elevation: number };

/** The side of a bucket (px). */
const BUCKET = 72;
/** How fast things come where they are sent. */
const FOLLOW = 8;
/** Metres that a piece is lifted by while it is moved, and dropped from. */
const LIFT = 0.06;
const DROP = 0.5;
const MIN_ELEVATION = 0.06;
const MAX_ELEVATION = 1.3;
/** The camera sways by itself, and leans a little to where the pointer is. */
const SWAY: Orbit = { azimuth: 0.11, elevation: 0.022 };
const LEAN: Orbit = { azimuth: 0.05, elevation: 0.025 };
/** A press that moves less than this (px) is a click. */
const CLICK = 6;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export type SceneSet = {
  /** Or what it is for a frame that is so many times wider than it is tall. */
  camera: SceneCamera | ((aspect: number) => SceneCamera);
  /** Pieces stay this close to the middle (metres). */
  reach: { x: number; z: number };
};

type LiveSceneOptions = {
  /** The part of the host that the room is composed in. */
  frame: HTMLElement;
  /** Nothing moves by itself. */
  isCalm: boolean;
  /** The browser took WebGL away. */
  onLost: () => void;
  /** A piece was pressed, or the floor between them. */
  onPick: (id: string | null) => void;
  /** The last bucket is done. */
  onRendered: () => void;
  /** After every frame: where the top of the selected piece is (px). */
  onDraw: (top: Point | null) => void;
};

type Press = Point & {
  pointerId: number;
  start: Point;
  isTouch: boolean;
  /** The piece that goes along, and where it was held. */
  piece?: { id: string; dx: number; dz: number };
};

/**
 * A room in 3D inside `host`: a press picks a piece, a drag moves it over the
 * floor, a drag of the floor turns the room. On a touch screen a drag always
 * turns the room, and up or down it scrolls the page.
 */
export class LiveScene {
  private readonly host: HTMLElement;
  private readonly options: LiveSceneOptions;
  private readonly canvas = document.createElement("canvas");
  private readonly isFrugal = !hasGraphicsCard();
  private readonly stage: SceneStage;
  private readonly loop: FrameLoop;
  private readonly resizeObserver: ResizeObserver;
  private readonly homes = new Map<string, ScenePlace>();
  private readonly places = new Map<string, ScenePlace>();
  private readonly goals = new Map<string, ScenePlace>();
  private set: SceneSet | null = null;
  private camera: SceneCamera | null = null;
  private isGone = false;
  private isRendered = false;
  private buckets: BucketRun | null = null;
  private selected: string | null = null;
  private hovered: string | null = null;
  private press: Press | null = null;
  private isPlaying = false;
  private time = 0;
  private orbit: Orbit = { azimuth: 0, elevation: 0 };
  private orbitGoal = this.orbit;
  private lean: Orbit = { azimuth: 0, elevation: 0 };
  private leanGoal = this.lean;

  /** Throws where there is no WebGL. */
  constructor(host: HTMLElement, options: LiveSceneOptions) {
    this.host = host;
    this.options = options;
    this.stage = new SceneStage(this.canvas, this.isFrugal);
    this.canvas.className = "size-full";
    this.canvas.addEventListener("webglcontextlost", options.onLost);
    host.append(this.canvas);
    host.addEventListener("pointerdown", this.grab);
    host.addEventListener("pointermove", this.move);
    host.addEventListener("pointerup", this.letGo);
    host.addEventListener("pointercancel", this.cancel);
    host.addEventListener("pointerleave", this.leave);

    this.loop = startFrameLoop(host, this.advance);
    this.resizeObserver = new ResizeObserver(this.fit);
    this.resizeObserver.observe(host);
    this.resizeObserver.observe(options.frame);
    this.fit();
  }

  factsOf(id: string): SceneFacts | null {
    return this.stage.factsOf(id);
  }

  /** Nothing is on show before this. */
  compose(set: SceneSet) {
    if (this.isGone) return;
    this.set = set;
    this.stage.light(Math.max(set.reach.x, set.reach.z) * 1.1);
    this.fit();
  }

  /** A new piece lands on the floor, or stands there from the start. */
  add(
    id: string,
    model: Object3D,
    { x, z, turn, isLamp }: Omit<ScenePlace, "lift"> & { isLamp?: boolean },
    isLanding = true,
  ) {
    if (this.isGone) return;
    const home = { x, z, turn, lift: 0 };
    const place = {
      ...home,
      lift: isLanding && !this.options.isCalm ? DROP : 0,
    };
    this.homes.set(id, home);
    this.goals.set(id, home);
    this.places.set(id, place);
    this.stage.add(id, model, place, isLamp);
    this.loop.wake();
  }

  /**
   * The room comes in wires and is rendered bucket by bucket over them. That
   * draws it twice, so a processor has all of it at once.
   */
  render() {
    if (this.isRendered || this.isGone) return;
    this.isRendered = true;
    this.loop.wake();
    if (this.options.isCalm || this.isFrugal) {
      this.options.onRendered();
      return;
    }
    const { offsetWidth, offsetHeight } = this.options.frame;
    this.buckets = new BucketRun(
      Math.max(Math.round(offsetWidth / BUCKET), 4),
      Math.max(Math.round(offsetHeight / BUCKET), 3),
    );
  }

  select(id: string | null) {
    this.selected = id;
    this.loop.wake();
  }

  /** Turns a piece on the spot. */
  turn(id: string, radians: number) {
    const goal = this.goals.get(id);
    if (goal) this.send(id, { ...goal, turn: goal.turn + radians });
  }

  /** Everything back to where it was at first. */
  reset() {
    for (const [id, home] of this.homes) this.send(id, home);
    const turns = Math.round(this.orbit.azimuth / (Math.PI * 2));
    this.orbitGoal = { azimuth: turns * Math.PI * 2, elevation: 0 };
    this.loop.wake();
  }

  setPlaying(isPlaying: boolean) {
    this.isPlaying = isPlaying;
    this.loop.wake();
  }

  setColors(colors: StageColors) {
    this.stage.setColors(colors);
    this.loop.wake();
  }

  destroy() {
    this.isGone = true;
    this.loop.stop();
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener("webglcontextlost", this.options.onLost);
    this.host.removeEventListener("pointerdown", this.grab);
    this.host.removeEventListener("pointermove", this.move);
    this.host.removeEventListener("pointerup", this.letGo);
    this.host.removeEventListener("pointercancel", this.cancel);
    this.host.removeEventListener("pointerleave", this.leave);
    this.stage.dispose();
    this.canvas.remove();
  }

  private send(id: string, place: ScenePlace) {
    this.goals.set(id, place);
    if (this.options.isCalm) {
      this.places.set(id, place);
      this.stage.place(id, place);
    }
    this.loop.wake();
  }

  private readonly fit = () => {
    const { clientWidth, clientHeight } = this.host;
    if (!clientWidth || !clientHeight) return;
    const host = this.host.getBoundingClientRect();
    const frame = this.options.frame.getBoundingClientRect();
    this.stage.resize(
      clientWidth,
      clientHeight,
      pixelRatioFor(clientWidth, clientHeight),
      {
        left: frame.left - host.left,
        top: frame.top - host.top,
        width: frame.width,
        height: frame.height,
      },
    );
    const { camera } = this.set ?? {};
    this.camera =
      typeof camera === "function"
        ? camera(frame.width / frame.height)
        : (camera ?? null);
    // The canvas is empty until it is drawn on again.
    this.draw();
  };

  private readonly advance = (dt: number) => {
    const isSwaying =
      this.isPlaying && !this.options.isCalm && this.places.size > 0;
    if (isSwaying && !this.press) this.time += dt;
    // No graphics card: a frame takes long, so nothing glides to its place.
    const isAtOnce = this.options.isCalm || this.isFrugal;
    const pace = 1 - Math.exp(-FOLLOW * dt);
    let isMoving = false;
    const follow = (from: number, to: number) => {
      if (isAtOnce || Math.abs(to - from) < 5e-4) return to;
      isMoving = true;
      return from + (to - from) * pace;
    };

    this.orbit = {
      azimuth: follow(this.orbit.azimuth, this.orbitGoal.azimuth),
      elevation: follow(this.orbit.elevation, this.orbitGoal.elevation),
    };
    this.lean = {
      azimuth: follow(this.lean.azimuth, this.leanGoal.azimuth),
      elevation: follow(this.lean.elevation, this.leanGoal.elevation),
    };
    for (const [id, goal] of this.goals) {
      const place = this.places.get(id);
      if (!place || place === goal) continue;
      const next = {
        x: follow(place.x, goal.x),
        z: follow(place.z, goal.z),
        turn: follow(place.turn, goal.turn),
        lift: follow(place.lift, goal.lift),
      };
      const isThere =
        next.x === goal.x &&
        next.z === goal.z &&
        next.turn === goal.turn &&
        next.lift === goal.lift;
      this.places.set(id, isThere ? goal : next);
      this.stage.place(id, next);
    }
    this.buckets?.advance(dt);
    if (this.buckets?.isDone) {
      this.buckets = null;
      this.options.onRendered();
    }
    this.draw();

    return (
      isSwaying || isMoving || this.press !== null || this.buckets !== null
    );
  };

  private draw() {
    const { camera } = this;
    if (!camera) return;
    this.stage.look({
      ...camera,
      azimuth:
        camera.azimuth +
        this.orbit.azimuth +
        this.lean.azimuth +
        Math.sin(this.time * 0.24) * SWAY.azimuth,
      elevation: clamp(
        camera.elevation +
          this.orbit.elevation +
          this.lean.elevation +
          Math.sin(this.time * 0.17) * SWAY.elevation,
        MIN_ELEVATION,
        MAX_ELEVATION,
      ),
    });
    this.stage.render(
      this.isRendered ? "render" : "wire",
      this.buckets ? { run: this.buckets, before: "wire" } : undefined,
    );
    if (this.hovered && this.hovered !== this.selected) {
      this.stage.mark(this.hovered, "hint");
    }
    if (this.selected) this.stage.mark(this.selected, "accent");
    this.options.onDraw(this.selected ? this.stage.topOf(this.selected) : null);
  }

  private pointOf(event: PointerEvent): Point {
    const { left, top } = this.host.getBoundingClientRect();
    return { x: event.clientX - left, y: event.clientY - top };
  }

  private hover(id: string | null) {
    this.host.style.cursor = this.press ? "grabbing" : id ? "move" : "grab";
    if (id === this.hovered) return;
    this.hovered = id;
    this.loop.wake();
  }

  private readonly grab = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    const point = this.pointOf(event);
    this.press = {
      ...point,
      pointerId: event.pointerId,
      start: point,
      isTouch: event.pointerType === "touch",
    };
    this.host.setPointerCapture(event.pointerId);
    this.loop.wake();
    // A finger may be about to scroll the page: a tap picks when it is over.
    if (this.press.isTouch) return;

    const id = this.stage.pick(point);
    const held = this.stage.floorAt(point);
    const goal = id && this.goals.get(id);
    this.hover(id);
    if (!id || !goal) return;
    this.options.onPick(id);
    if (!held) return;
    this.press.piece = { id, dx: goal.x - held.x, dz: goal.z - held.z };
  };

  private readonly move = (event: PointerEvent) => {
    const point = this.pointOf(event);
    if (event.pointerType === "mouse") {
      const { clientWidth, clientHeight } = this.host;
      this.leanGoal = this.options.isCalm
        ? this.lean
        : {
            azimuth: (point.x / clientWidth - 0.5) * -2 * LEAN.azimuth,
            elevation: (point.y / clientHeight - 0.5) * 2 * LEAN.elevation,
          };
      this.loop.wake();
    }
    const { camera, press, set } = this;
    if (!press) {
      if (event.pointerType === "mouse") this.hover(this.stage.pick(point));
      return;
    }
    if (event.pointerId !== press.pointerId || !camera || !set) return;

    if (press.piece) {
      const { id, dx, dz } = press.piece;
      const at = this.stage.floorAt(point);
      const goal = this.goals.get(id);
      const isMoved =
        Math.hypot(point.x - press.start.x, point.y - press.start.y) > CLICK;
      if (at && goal && (isMoved || goal.lift > 0)) {
        this.send(id, {
          ...goal,
          x: clamp(at.x + dx, -set.reach.x, set.reach.x),
          z: clamp(at.z + dz, -set.reach.z, set.reach.z),
          lift: LIFT,
        });
      }
    } else {
      // Half a turn across the whole room.
      const radians = Math.PI / this.options.frame.clientWidth;
      this.orbitGoal = {
        azimuth: this.orbitGoal.azimuth + (press.x - point.x) * radians,
        elevation: clamp(
          this.orbitGoal.elevation +
            (press.isTouch ? 0 : (point.y - press.y) * radians * 0.7),
          MIN_ELEVATION - camera.elevation,
          MAX_ELEVATION - camera.elevation,
        ),
      };
      this.loop.wake();
    }
    press.x = point.x;
    press.y = point.y;
  };

  private readonly letGo = (event: PointerEvent) => {
    const { press } = this;
    if (event.pointerId !== press?.pointerId) return;
    this.press = null;
    const isClick =
      Math.hypot(press.x - press.start.x, press.y - press.start.y) <= CLICK;
    if (press.piece) this.land(press.piece.id);
    else if (isClick) this.options.onPick(this.stage.pick(press.start));
    if (!press.isTouch) this.hover(this.stage.pick(this.pointOf(event)));
    this.loop.wake();
  };

  private readonly cancel = (event: PointerEvent) => {
    if (event.pointerId !== this.press?.pointerId) return;
    if (this.press.piece) this.land(this.press.piece.id);
    this.press = null;
  };

  private readonly leave = () => {
    this.leanGoal = { azimuth: 0, elevation: 0 };
    if (!this.press) this.hover(null);
    this.loop.wake();
  };

  private land(id: string) {
    const goal = this.goals.get(id);
    if (goal) this.send(id, { ...goal, lift: 0 });
  }
}
