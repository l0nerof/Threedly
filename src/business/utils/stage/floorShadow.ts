import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { HorizontalBlurShader } from "three/examples/jsm/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/examples/jsm/shaders/VerticalBlurShader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";

/** The side of the picture that the shadow is painted in (px). */
const SIZE = 1024;
const FRUGAL_SIZE = 256;
/** Points of the softbox that the shadow is cast from, one shadow for each. */
const SAMPLES = 28;
const FRUGAL_SAMPLES = 8;
/** Half the width of the softbox, for a light one metre away. */
const SPREAD = 0.42;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const ADD_FRAGMENT = /* glsl */ `
uniform sampler2D shadow;
uniform float weight;
uniform bool isFlipped;
varying vec2 vUv;
void main() {
  vec2 uv = vec2(vUv.x, isFlipped ? 1.0 - vUv.y : vUv.y);
  gl_FragColor = vec4(0.0, 0.0, 0.0, texture2D(shadow, uv).a * weight);
}`;

/** How dark the shadow away from the light is, and the one right underneath. */
const CAST_WEIGHT = 0.4;
const CONTACT_WEIGHT = 0.55;

/**
 * The shadow on the floor under a model that stands still, painted once: a soft
 * one away from a big light, and the dark of what stands close to the floor.
 */
export class FloorShadow {
  readonly plane: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly samples: number;
  private readonly target: THREE.WebGLRenderTarget;
  private readonly layer: THREE.WebGLRenderTarget;
  private readonly spare: THREE.WebGLRenderTarget;
  /** What models are dressed in for their shadows, by how dense they are. */
  private readonly flats = new Map<number, THREE.MeshBasicMaterial>();
  private readonly depth = new THREE.MeshDepthMaterial({
    side: THREE.DoubleSide,
  });
  private readonly add = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: ADD_FRAGMENT,
    uniforms: {
      shadow: { value: null },
      weight: { value: 1 },
      isFlipped: { value: false },
    },
    transparent: true,
    depthTest: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
  });
  private readonly addQuad = new FullScreenQuad(this.add);
  private readonly blurs = [HorizontalBlurShader, VerticalBlurShader].map(
    (shader) => {
      const material = new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.clone(shader.uniforms),
        vertexShader: shader.vertexShader,
        fragmentShader: shader.fragmentShader,
        depthTest: false,
      });
      return { material, quad: new FullScreenQuad(material) };
    },
  );

  /** `isFrugal`: for a processor that does the work of a graphics card. */
  constructor(isFrugal = false) {
    const size = isFrugal ? FRUGAL_SIZE : SIZE;
    this.samples = isFrugal ? FRUGAL_SAMPLES : SAMPLES;
    this.target = new THREE.WebGLRenderTarget(size, size, {
      type: THREE.HalfFloatType,
    });
    this.layer = new THREE.WebGLRenderTarget(size, size);
    this.spare = new THREE.WebGLRenderTarget(size, size);
    this.depth.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );",
        "gl_FragColor = vec4( vec3( 0.0 ), pow( 1.0 - fragCoordZ, 1.5 ) );",
      );
    };
    this.plane = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        map: this.target.texture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
  }

  /**
   * `model` stands on the floor in the middle, `box` is around it, `light` is
   * where the light comes from.
   */
  cast(
    renderer: THREE.WebGLRenderer,
    model: THREE.Object3D,
    box: THREE.Box3,
    light: THREE.Vector3,
  ) {
    const size = box.getSize(new THREE.Vector3());
    const slant = Math.hypot(light.x, light.z) / light.y + SPREAD;
    const reach = Math.max(size.x, size.z) + size.y * slant * 2;
    const half = reach / 2;
    const scene = new THREE.Scene();
    const copy = clone(model);
    copy.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      // Glass lets light through, and more of it where there is less glass.
      part.material = this.flat(
        part.material.transparent ? part.material.opacity : 1,
      );
    });
    scene.add(copy);

    const alpha = renderer.getClearAlpha();
    const isShadowed = renderer.shadowMap.enabled;
    renderer.shadowMap.enabled = false;
    renderer.setClearAlpha(0);
    renderer.setRenderTarget(this.target);
    renderer.clear();

    const above = new THREE.OrthographicCamera(-half, half, half, -half, 0, 2);
    above.position.y = 1;
    above.rotation.x = -Math.PI / 2;
    above.updateMatrixWorld();
    scene.matrixAutoUpdate = false;
    renderer.autoClear = false;
    for (let sample = 0; sample < this.samples; sample += 1) {
      const radius = SPREAD * Math.sqrt((sample + 0.5) / this.samples);
      const angle = sample * GOLDEN_ANGLE;
      const x = light.x / light.y + Math.cos(angle) * radius;
      const z = light.z / light.y + Math.sin(angle) * radius;
      // Lays every point of the model down on the floor along the light.
      scene.matrix.set(1, -x, 0, 0, 0, 1e-4, 0, 0, 0, -z, 1, 0, 0, 0, 0, 1);
      scene.updateMatrixWorld(true);
      renderer.setRenderTarget(this.layer);
      renderer.clear();
      renderer.render(scene, above);
      this.pour(renderer, CAST_WEIGHT / this.samples);
    }
    // Melts the separate shadows of a thin leg into one.
    this.blur(renderer, this.target, 0.9);

    const height = Math.max(size.x, size.y, size.z) * 0.24;
    const below = new THREE.OrthographicCamera(
      -half,
      half,
      half,
      -half,
      0,
      height,
    );
    below.rotation.x = Math.PI / 2;
    below.updateMatrixWorld();
    scene.overrideMaterial = this.depth;
    scene.matrix.identity();
    scene.updateMatrixWorld(true);
    renderer.setRenderTarget(this.layer);
    renderer.clear();
    renderer.render(scene, below);
    for (const spread of [2.2, 1.2, 0.5]) {
      this.blur(renderer, this.layer, spread);
    }
    // From below, the back of the floor is at the bottom.
    this.pour(renderer, CONTACT_WEIGHT, true);

    renderer.autoClear = true;
    renderer.setRenderTarget(null);
    renderer.setClearAlpha(alpha);
    renderer.shadowMap.enabled = isShadowed;

    this.plane.scale.set(reach, 1, reach);
    this.plane.position.y = 0.0004 * reach;
  }

  dispose() {
    this.target.dispose();
    this.layer.dispose();
    this.spare.dispose();
    for (const flat of this.flats.values()) flat.dispose();
    this.depth.dispose();
    this.add.dispose();
    this.addQuad.dispose();
    this.plane.geometry.dispose();
    this.plane.material.dispose();
    for (const { material, quad } of this.blurs) {
      material.dispose();
      quad.dispose();
    }
  }

  private flat(opacity: number) {
    const flat =
      this.flats.get(opacity) ??
      new THREE.MeshBasicMaterial({
        color: "#000000",
        depthTest: false,
        // Black on black needs no order: the back and the front go at once.
        forceSinglePass: true,
        opacity,
        side: THREE.DoubleSide,
        transparent: true,
      });
    this.flats.set(opacity, flat);
    return flat;
  }

  /** Adds the layer to the shadow that is there already. */
  private pour(
    renderer: THREE.WebGLRenderer,
    weight: number,
    isFlipped = false,
  ) {
    this.add.uniforms.shadow.value = this.layer.texture;
    this.add.uniforms.weight.value = weight;
    this.add.uniforms.isFlipped.value = isFlipped;
    renderer.setRenderTarget(this.target);
    this.addQuad.render(renderer);
  }

  private blur(
    renderer: THREE.WebGLRenderer,
    target: THREE.WebGLRenderTarget,
    spread: number,
  ) {
    const [across, along] = this.blurs;
    across.material.uniforms.tDiffuse.value = target.texture;
    across.material.uniforms.h.value = spread / 256;
    renderer.setRenderTarget(this.spare);
    renderer.clear();
    across.quad.render(renderer);
    along.material.uniforms.tDiffuse.value = this.spare.texture;
    along.material.uniforms.v.value = spread / 256;
    renderer.setRenderTarget(target);
    renderer.clear();
    along.quad.render(renderer);
  }
}
