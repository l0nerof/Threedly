import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D mask;
uniform vec3 color;
uniform vec2 pixel;
uniform float width;
varying vec2 vUv;
void main() {
  float around = 0.0;
  for (int i = 0; i < 16; i++) {
    float angle = float(i) * 0.3926990817;
    vec2 at = vUv + vec2(cos(angle), sin(angle)) * pixel * width;
    around = max(around, texture2D(mask, at).r);
  }
  float line = around * (1.0 - texture2D(mask, vUv).r);
  if (line < 0.01) discard;
  gl_FragColor = vec4(color, line);
  #include <colorspace_fragment>
}`;

/** A line around a model as the camera sees it, the same all the way round. */
export class SelectionOutline {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly mask: THREE.WebGLRenderTarget;
  private readonly material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      mask: { value: null as THREE.Texture | null },
      color: { value: new THREE.Color() },
      pixel: { value: new THREE.Vector2() },
      width: { value: 1 },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  private readonly quad = new FullScreenQuad(this.material);

  /** `isFrugal`: for a processor that does the work of a graphics card. */
  constructor(renderer: THREE.WebGLRenderer, isFrugal = false) {
    this.renderer = renderer;
    this.mask = new THREE.WebGLRenderTarget(1, 1, {
      samples: isFrugal ? 0 : 4,
    });
    this.material.uniforms.mask.value = this.mask.texture;
  }

  /** `silhouette`: the model in plain white. `width` is in CSS px. */
  draw(
    silhouette: THREE.Object3D,
    camera: THREE.Camera,
    color: string,
    width: number,
  ) {
    const { renderer, mask, material } = this;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    mask.setSize(size.x, size.y);
    this.scene.clear();
    this.scene.add(silhouette);

    renderer.setRenderTarget(mask);
    renderer.clear();
    renderer.render(this.scene, camera);
    renderer.setRenderTarget(null);

    material.uniforms.color.value.set(color);
    material.uniforms.pixel.value.set(1 / size.x, 1 / size.y);
    material.uniforms.width.value = width * renderer.getPixelRatio();
    renderer.autoClear = false;
    // Every pixel of it looks around: only where the line can be.
    const { min, max } = this.reach(silhouette, camera, width);
    renderer.setScissor(min.x, min.y, max.x - min.x, max.y - min.y);
    renderer.setScissorTest(true);
    this.quad.render(renderer);
    renderer.setScissorTest(false);
    renderer.autoClear = true;
  }

  dispose() {
    this.mask.dispose();
    this.material.dispose();
    this.quad.dispose();
  }

  /** Where on the canvas the line may be, in CSS px from the bottom left. */
  private reach(object: THREE.Object3D, camera: THREE.Camera, width: number) {
    const { min, max } = new THREE.Box3().setFromObject(object);
    const canvas = this.renderer.getSize(new THREE.Vector2());
    const reach = new THREE.Box2();
    for (const x of [min.x, max.x])
      for (const y of [min.y, max.y])
        for (const z of [min.z, max.z]) {
          const seen = new THREE.Vector3(x, y, z).project(camera);
          reach.expandByPoint(
            new THREE.Vector2(seen.x + 1, seen.y + 1)
              .multiplyScalar(0.5)
              .multiply(canvas),
          );
        }
    return reach.expandByScalar(width + 1);
  }
}
