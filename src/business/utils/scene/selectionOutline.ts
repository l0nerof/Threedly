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
  private readonly mask = new THREE.WebGLRenderTarget(1, 1, { samples: 4 });
  private readonly material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      mask: { value: this.mask.texture },
      color: { value: new THREE.Color() },
      pixel: { value: new THREE.Vector2() },
      width: { value: 1 },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  private readonly quad = new FullScreenQuad(this.material);

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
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
    this.quad.render(renderer);
    renderer.autoClear = true;
  }

  dispose() {
    this.mask.dispose();
    this.material.dispose();
    this.quad.dispose();
  }
}
