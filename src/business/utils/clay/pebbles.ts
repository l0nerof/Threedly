// A tiny 2D physics for clay pebbles: round bodies that fall, slide and settle
// flat side down, squash where they hit something and jiggle back, or float and
// shy away from the pointer. The components write the transforms to the DOM.

export type PebbleSpec = {
  /** Radius in px at the layout's reference size. */
  r: number;
  /** Which of the four clays: `chart-1` to `chart-4`. */
  tone: 1 | 2 | 3 | 4;
  /** Width ÷ height of the drawn pebble. Default 1.15. */
  aspect?: number;
  /** Which outline of the `clay-pebble` utility. */
  shape?: 0 | 1 | 2 | 3;
};

export type Body = {
  r: number;
  invMass: number;
  /** Drawn size: an ellipse a little wider than tall, flat side down. */
  w: number;
  h: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  /** The angle it settles back to. */
  rest: number;
  /** Squash along (nx, ny): > 0 flattens, < 0 stretches. */
  squash: number;
  squashV: number;
  nx: number;
  ny: number;
  /** Where a floating pebble returns to, and its bobbing phase. */
  homeX: number;
  homeY: number;
  phase: number;
  grounded: boolean;
  active: boolean;
  /** World time (s) when a dropped pebble starts to fall. */
  wakeAt: number;
  /** How much lower than its round body the flatter pebble is drawn. */
  drop: number;
  /** Drawn this much larger or smaller than (w, h) while it is reshaped. */
  sx: number;
  sy: number;
  /** Someone else moves it (the workshop): no forces and no contacts. */
  held: boolean;
  /** The share of its radius that others touch; grows back once let go. */
  firm: number;
};

export type WorldConfig = {
  /** px/s², 0 for floating pebbles. */
  gravity: number;
  /** The floor's y, or null for none. */
  floor: number | null;
  wallLeft: number | null;
  wallRight: number | null;
  /** Bounce off the floor and walls: clay barely bounces. */
  restitution: number;
  /** Bounce between pebbles. */
  pairRestitution: number;
  /** Floating pebbles spring back to their home and bob around it. */
  home: { stiffness: number; damping: number; bob: number } | null;
  /** The pointer's own radius when it shoves pebbles. */
  pointerRadius: number;
  /** Floating pebbles also shy away from a pointer within this distance… */
  fieldRadius: number;
  /** …with this push (px/s²) right next to it. */
  fieldStrength: number;
};

type Pointer = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
  lastT: number;
};

const STEP = 1 / 120;
const MAX_STEPS = 5;
const MAX_SPEED = 2200;
const SQUASH_STIFFNESS = 260;
const SQUASH_DAMPING = 10;
const SQUASH_PER_SPEED = 0.0056;
const MAX_KICK = 5.2;
/** A flick of the pointer nudges pebbles; it never fires them across the box. */
const MAX_SHOVE_SPEED = 800;
/** Slower impacts than this (px/s) don't bounce: the pebble just rests. */
const RESTING_SPEED = 60;
/** Clay sticks: slower sliding than this (px/s) stops on the spot. */
const STICK_SPEED = 30;
/** A pebble that was let go is itself again after this long (s). */
const REFORM_TIME = 0.45;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/** Squash a body along the direction (nx, ny) with an impact of `speed` px/s. */
export function hit(body: Body, nx: number, ny: number, speed: number) {
  if (speed < 30) return;
  const kick = Math.min(speed * SQUASH_PER_SPEED, MAX_KICK);
  if (Math.abs(body.squash) < 0.02 && Math.abs(body.squashV) < 0.6) {
    body.nx = nx;
    body.ny = ny;
    body.squashV += kick;
    return;
  }
  // A squash is a quadrupole: an impact at 90° to the current one stretches it.
  const along = body.nx * nx + body.ny * ny;
  const across = body.nx * ny - body.ny * nx;
  body.squashV += kick * (along * along - across * across);
}

/** The squash springs back and jiggles out. */
function jiggle(body: Body, dt: number) {
  body.squashV +=
    (-SQUASH_STIFFNESS * body.squash - SQUASH_DAMPING * body.squashV) * dt;
  body.squash = clamp(body.squash + body.squashV * dt, -0.22, 0.28);
}

/** A pebble that was let go rounds back to its own size and firmness. */
function reform(body: Body, dt: number) {
  const left = 1 - body.firm;
  body.firm = Math.min(body.firm + dt / REFORM_TIME, 1);
  const share = left > 0 ? (1 - body.firm) / left : 0;
  body.sx = 1 + (body.sx - 1) * share;
  body.sy = 1 + (body.sy - 1) * share;
}

export function makeBody(spec: PebbleSpec, scale: number): Body {
  const r = Math.max(spec.r * scale, 4);
  const aspect = spec.aspect ?? 1.15;
  const root = Math.sqrt(aspect);
  const h = (2 * r) / root;
  return {
    r,
    invMass: 1 / (r * r),
    w: 2 * r * root,
    h,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    spin: 0,
    rest: 0,
    squash: 0,
    squashV: 0,
    nx: 0,
    ny: -1,
    homeX: 0,
    homeY: 0,
    phase: 0,
    grounded: false,
    active: true,
    wakeAt: 0,
    drop: r - h / 2,
    sx: 1,
    sy: 1,
    held: false,
    firm: 1,
  };
}

export class PebbleWorld {
  readonly bodies: Body[];
  readonly config: WorldConfig;
  time = 0;
  private accumulator = 0;
  private readonly pointer: Pointer = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    active: false,
    lastT: 0,
  };

  constructor(bodies: Body[], config: WorldConfig) {
    this.bodies = bodies;
    this.config = config;
  }

  /** The pointer moved to (x, y) in world px at `now` (ms). */
  movePointer(x: number, y: number, now: number) {
    const pointer = this.pointer;
    if (pointer.active && now > pointer.lastT) {
      const dt = Math.min((now - pointer.lastT) / 1000, 0.1);
      const rawX = (x - pointer.x) / dt;
      const rawY = (y - pointer.y) / dt;
      pointer.vx = clamp(pointer.vx * 0.4 + rawX * 0.6, -3000, 3000);
      pointer.vy = clamp(pointer.vy * 0.4 + rawY * 0.6, -3000, 3000);
    } else {
      pointer.vx = 0;
      pointer.vy = 0;
    }
    pointer.x = x;
    pointer.y = y;
    pointer.lastT = now;
    pointer.active = true;
  }

  leavePointer() {
    this.pointer.active = false;
    this.pointer.vx = 0;
    this.pointer.vy = 0;
  }

  /** Every pebble gives a little hop (the turntable thumps). */
  hop(strength: number) {
    this.bodies.forEach((body, index) => {
      if (!body.active) return;
      const share = 0.75 + ((index * 37) % 10) / 40;
      body.vy -= strength * share;
      body.spin += (index % 2 ? 1 : -1) * 1.4;
      // A stretch upwards as it leaves, then the jiggle does the rest.
      body.nx = 0;
      body.ny = -1;
      body.squashV -= 2.4 * share;
    });
  }

  /** Runs the simulation for `frameDt` seconds in fixed steps. */
  advance(frameDt: number) {
    this.accumulator += Math.min(frameDt, STEP * MAX_STEPS);
    while (this.accumulator >= STEP) {
      this.step(STEP);
      this.accumulator -= STEP;
    }
  }

  private step(dt: number) {
    const { config } = this;
    this.time += dt;
    const pointer = this.pointer;
    const decay = Math.exp(-14 * dt);
    pointer.vx *= decay;
    pointer.vy *= decay;

    for (const body of this.bodies) {
      if (!body.active) {
        if (this.time >= body.wakeAt) body.active = true;
        else continue;
      }
      if (body.held) {
        jiggle(body, dt);
        continue;
      }
      if (config.home) {
        const { stiffness, damping, bob } = config.home;
        const t = this.time + body.phase;
        const targetX = body.homeX + Math.sin(t * 0.83) * bob;
        const targetY = body.homeY + Math.sin(t * 1.13 + 1.7) * bob * 1.2;
        body.vx += (stiffness * (targetX - body.x) - damping * body.vx) * dt;
        body.vy += (stiffness * (targetY - body.y) - damping * body.vy) * dt;
        // A slow sway around the resting tilt.
        const sway = body.rest + Math.sin(t * 0.61 + 0.4) * 0.09;
        body.spin += (40 * (sway - body.angle) - 6 * body.spin) * dt;
      } else {
        body.vy += config.gravity * dt;
        const air = Math.exp(-0.25 * dt);
        body.vx *= air;
        body.vy *= air;
        if (body.grounded) {
          // Clay settles flat side down instead of rolling away.
          body.spin +=
            (-70 * Math.sin(body.angle - body.rest) - 12 * body.spin) * dt;
        } else {
          body.spin *= Math.exp(-0.8 * dt);
        }
      }
      const speed = Math.hypot(body.vx, body.vy);
      if (speed > MAX_SPEED) {
        body.vx *= MAX_SPEED / speed;
        body.vy *= MAX_SPEED / speed;
      }
      body.x += body.vx * dt;
      body.y += body.vy * dt;
      body.angle += body.spin * dt;
      jiggle(body, dt);
      if (body.firm < 1) reform(body, dt);
      body.grounded = false;
    }

    if (pointer.active) this.pushByPointer(dt);
    for (let pass = 0; pass < 3; pass += 1) {
      this.collidePairs(pass === 0);
      this.collideBounds(pass === 0);
    }
  }

  private pushByPointer(dt: number) {
    const { config, pointer } = this;
    const pushX = clamp(pointer.vx, -MAX_SHOVE_SPEED, MAX_SHOVE_SPEED);
    const pushY = clamp(pointer.vy, -MAX_SHOVE_SPEED, MAX_SHOVE_SPEED);
    for (const body of this.bodies) {
      if (!body.active) continue;
      const dx = body.x - pointer.x;
      const dy = body.y - pointer.y;
      const distance = Math.hypot(dx, dy) || 0.001;
      const nx = dx / distance;
      const ny = dy / distance;
      if (config.home && distance < config.fieldRadius) {
        // Floating pebbles shy away before the pointer even touches them.
        const falloff = 1 - distance / config.fieldRadius;
        const push = config.fieldStrength * falloff * falloff;
        body.vx += nx * push * dt;
        body.vy += ny * push * dt;
        body.spin += (nx * pushY - ny * pushX) * 0.0006 * falloff;
      }
      const reach = body.r + config.pointerRadius;
      if (distance >= reach) continue;
      body.x = pointer.x + nx * reach;
      body.y = pointer.y + ny * reach;
      const approach = (body.vx - pushX) * nx + (body.vy - pushY) * ny;
      if (approach < 0) {
        body.vx -= 1.2 * approach * nx;
        body.vy -= 1.2 * approach * ny;
        // A glancing shove sets it spinning.
        body.spin += ((pushX * ny - pushY * nx) / body.r) * 0.1;
        // A push is softer than a fall: it dents the clay less.
        hit(body, nx, ny, -approach * 0.55);
      }
    }
  }

  private collidePairs(isFirstPass: boolean) {
    const bodies = this.bodies;
    const restitution = this.config.pairRestitution;
    for (let i = 0; i < bodies.length; i += 1) {
      const a = bodies[i];
      if (!a?.active || a.held) continue;
      for (let j = i + 1; j < bodies.length; j += 1) {
        const b = bodies[j];
        if (!b?.active || b.held) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const reach = a.r * a.firm + b.r * b.firm;
        const distanceSq = dx * dx + dy * dy;
        if (distanceSq >= reach * reach) continue;
        const distance = Math.sqrt(distanceSq) || 0.001;
        const nx = dx / distance;
        const ny = dy / distance;
        const overlap = reach - distance;
        const total = a.invMass + b.invMass;
        a.x -= nx * overlap * (a.invMass / total);
        a.y -= ny * overlap * (a.invMass / total);
        b.x += nx * overlap * (b.invMass / total);
        b.y += ny * overlap * (b.invMass / total);
        // Resting on another pebble counts as standing on something.
        if (ny > 0.5) a.grounded = true;
        if (ny < -0.5) b.grounded = true;
        const relX = b.vx - a.vx;
        const relY = b.vy - a.vy;
        const closing = relX * nx + relY * ny;
        if (closing >= 0) continue;
        // Every pass takes out what is still closing, so stacks rest; only
        // the first bounces, rubs and dents.
        const bounce =
          isFirstPass && -closing > RESTING_SPEED ? restitution : 0;
        const impulse = (-(1 + bounce) * closing) / total;
        a.vx -= impulse * a.invMass * nx;
        a.vy -= impulse * a.invMass * ny;
        b.vx += impulse * b.invMass * nx;
        b.vy += impulse * b.invMass * ny;
        if (!isFirstPass) continue;
        // Clay is sticky: most of the sliding between two pebbles stops, and
        // slow sliding stops altogether.
        const tangentX = relX - closing * nx;
        const tangentY = relY - closing * ny;
        const isStuck = Math.hypot(tangentX, tangentY) < STICK_SPEED;
        const grip = (isStuck ? 1 : 0.22) / total;
        a.vx += tangentX * grip * a.invMass;
        a.vy += tangentY * grip * a.invMass;
        b.vx -= tangentX * grip * b.invMass;
        b.vy -= tangentY * grip * b.invMass;
        hit(a, -nx, -ny, -closing * 0.8);
        hit(b, nx, ny, -closing * 0.8);
      }
    }
  }

  private collideBounds(isFirstPass: boolean) {
    const { config } = this;
    for (const body of this.bodies) {
      if (!body.active || body.held) continue;
      // The walls are the box's clipped edges, often unseen: a light dent only.
      if (config.wallLeft !== null && body.x - body.r < config.wallLeft) {
        body.x = config.wallLeft + body.r;
        if (isFirstPass && body.vx < 0) {
          hit(body, 1, 0, -body.vx * 0.5);
          body.vx =
            -body.vx > RESTING_SPEED ? -body.vx * config.restitution : 0;
        }
      }
      if (config.wallRight !== null && body.x + body.r > config.wallRight) {
        body.x = config.wallRight - body.r;
        if (isFirstPass && body.vx > 0) {
          hit(body, -1, 0, body.vx * 0.5);
          body.vx = body.vx > RESTING_SPEED ? -body.vx * config.restitution : 0;
        }
      }
      if (config.floor === null || body.y + body.r <= config.floor) continue;
      body.y = config.floor - body.r;
      body.grounded = true;
      if (body.vy > 0) {
        if (isFirstPass) hit(body, 0, -1, body.vy);
        const bounce =
          isFirstPass && body.vy > RESTING_SPEED ? config.restitution : 0;
        body.vy *= -bounce;
      }
      if (!isFirstPass) continue;
      // Friction along the floor; a little of it turns into a roll. Slow
      // sliding stops: the clay sticks.
      body.spin += (body.vx / body.r) * 0.05;
      body.vx *= Math.abs(body.vx) < STICK_SPEED ? 0 : 0.93;
    }
  }
}

/** Sizes a `clay-pebble` element: its shading is in em. */
export function sizePebble(element: HTMLElement, w: number, h: number) {
  element.style.width = `${w.toFixed(1)}px`;
  element.style.height = `${h.toFixed(1)}px`;
  element.style.fontSize = `${Math.min(w, h).toFixed(1)}px`;
}

/** The CSS transform that draws a body: squash, stretch on the move, tilt. */
export function transformOf(body: Body): string {
  const { squash, nx, ny } = body;
  // Squash about the contact point, so a landing pebble stays on the floor.
  const shift = squash > 0 ? (body.h / 2) * squash * 0.85 : 0;
  const x = body.x - body.w / 2 - nx * shift;
  const y = body.y - body.h / 2 - ny * shift;
  const axis = Math.atan2(-nx, ny);
  const parts = [`translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`];
  let frame = 0;
  if (Math.abs(squash) > 0.002) {
    parts.push(
      `rotate(${axis.toFixed(4)}rad)`,
      `scale(${(1 + squash * 0.8).toFixed(4)}, ${(1 - squash).toFixed(4)})`,
    );
    frame = axis;
  }
  // A stretch along the flight, only in the air.
  const speed = Math.hypot(body.vx, body.vy);
  const stretch = body.grounded ? 0 : Math.min(speed * 0.00009, 0.1);
  if (stretch > 0.01) {
    const direction = Math.atan2(-body.vx / speed, body.vy / speed);
    parts.push(
      `rotate(${(direction - frame).toFixed(4)}rad)`,
      `scale(${(1 - stretch * 0.5).toFixed(4)}, ${(1 + stretch).toFixed(4)})`,
    );
    frame = direction;
  }
  parts.push(`rotate(${(body.angle - frame).toFixed(4)}rad)`);
  // The drawn pebble is flatter than its round body: sit it on its flat side.
  if (body.drop > 0.2) parts.push(`translateY(${body.drop.toFixed(2)}px)`);
  if (Math.abs(body.sx - 1) > 0.002 || Math.abs(body.sy - 1) > 0.002)
    parts.push(`scale(${body.sx.toFixed(4)}, ${body.sy.toFixed(4)})`);
  return parts.join(" ");
}
