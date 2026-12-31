import * as THREE from "three";
import type { BucketRun, Cell } from "./buckets";

/** How thick the corners of a cell at work are (CSS px). */
const LINE = 2;

const VERTEX = /* glsl */ `
attribute vec2 cell;
uniform vec2 cells;
/** Left, bottom, width and height in clip space. */
uniform vec4 frame;
varying vec2 at;
void main() {
  at = position.xy + 0.5;
  gl_Position = vec4(frame.xy + (cell + at) / cells * frame.zw, 0.0, 1.0);
}`;

const MARK_FRAGMENT = /* glsl */ `
void main() {
  gl_FragColor = vec4(1.0);
}`;

const CORNER_FRAGMENT = /* glsl */ `
uniform vec3 color;
/** The size of a cell and the thickness of its line in pixels. */
uniform vec2 size;
uniform float line;
varying vec2 at;
void main() {
  vec2 far = min(at, 1.0 - at) * size;
  float isLine = 1.0 - step(line, min(far.x, far.y));
  float isCorner = 1.0 - step(min(size.x, size.y) * 0.28, max(far.x, far.y));
  if (isLine * isCorner < 0.5) discard;
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}`;

/** Squares of the picture's grid, any of them, drawn over the whole canvas. */
class Cells {
  readonly scene = new THREE.Scene();
  readonly material: THREE.ShaderMaterial;
  private geometry = new THREE.InstancedBufferGeometry();
  private readonly mesh: THREE.Mesh;

  constructor(material: THREE.ShaderMaterial) {
    this.material = material;
    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
  }

  put(cells: Cell[]) {
    this.geometry.dispose();
    const square = new THREE.PlaneGeometry(1, 1);
    this.geometry = new THREE.InstancedBufferGeometry();
    this.geometry.index = square.index;
    this.geometry.setAttribute("position", square.getAttribute("position"));
    this.geometry.setAttribute(
      "cell",
      new THREE.InstancedBufferAttribute(
        new Float32Array(cells.flatMap(({ col, row }) => [col, row])),
        2,
      ),
    );
    this.geometry.instanceCount = cells.length;
    this.mesh.geometry = this.geometry;
    this.mesh.visible = cells.length > 0;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}

type DrawOptions = {
  run: BucketRun;
  /** The rendered part of the canvas (CSS px, from its top left corner). */
  frame: { left: number; top: number; width: number; height: number };
  canvas: { width: number; height: number };
  color: string;
  /** Draws the scene as it was, and as it becomes. */
  before: () => void;
  after: () => void;
};

/** Two pictures of a scene on one canvas: the second is where the buckets were. */
export class BucketPass {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly camera = new THREE.Camera();
  private readonly marks: Cells;
  private readonly corners: Cells;

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
    const shared = {
      vertexShader: VERTEX,
      depthTest: false,
      depthWrite: false,
    };
    const uniforms = () => ({
      cells: { value: new THREE.Vector2(1, 1) },
      frame: { value: new THREE.Vector4() },
    });
    this.marks = new Cells(
      new THREE.ShaderMaterial({
        ...shared,
        uniforms: uniforms(),
        fragmentShader: MARK_FRAGMENT,
        colorWrite: false,
      }),
    );
    this.corners = new Cells(
      new THREE.ShaderMaterial({
        ...shared,
        uniforms: {
          ...uniforms(),
          color: { value: new THREE.Color() },
          size: { value: new THREE.Vector2() },
          line: { value: LINE },
        },
        fragmentShader: CORNER_FRAGMENT,
      }),
    );
  }

  draw({ run, frame, canvas, color, before, after }: DrawOptions) {
    const { renderer } = this;
    const { stencil } = renderer.state.buffers;
    const gl = renderer.getContext();
    const ratio = renderer.getPixelRatio();

    for (const { material } of [this.marks, this.corners]) {
      material.uniforms.cells.value.set(run.cols, run.rows);
      material.uniforms.frame.value.set(
        (frame.left / canvas.width) * 2 - 1,
        1 - ((frame.top + frame.height) / canvas.height) * 2,
        (frame.width / canvas.width) * 2,
        (frame.height / canvas.height) * 2,
      );
    }
    this.corners.material.uniforms.color.value.set(color);
    this.corners.material.uniforms.line.value = LINE * ratio;
    this.corners.material.uniforms.size.value.set(
      (frame.width / run.cols) * ratio,
      (frame.height / run.rows) * ratio,
    );
    this.marks.put(run.rendered);
    this.corners.put(run.working);

    const only = (value: number) => {
      stencil.setLocked(false);
      stencil.setFunc(gl.EQUAL, value, 0xff);
      stencil.setOp(gl.KEEP, gl.KEEP, gl.KEEP);
      stencil.setLocked(true);
    };
    renderer.autoClear = false;
    renderer.clear();
    stencil.setTest(true);
    stencil.setFunc(gl.ALWAYS, 1, 0xff);
    stencil.setOp(gl.KEEP, gl.KEEP, gl.REPLACE);
    stencil.setLocked(true);
    renderer.render(this.marks.scene, this.camera);
    only(1);
    after();
    only(0);
    before();
    stencil.setLocked(false);
    stencil.setTest(false);
    renderer.render(this.corners.scene, this.camera);
    renderer.autoClear = true;
  }

  dispose() {
    this.marks.dispose();
    this.corners.dispose();
  }
}
