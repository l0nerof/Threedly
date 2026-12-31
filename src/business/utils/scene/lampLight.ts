import * as THREE from "three";

/** On a seat a metre below, about as bright as the light of the studio. */
const POWER = 13;
/** Half the angle of its cone (radians), and how soft the cone's edge is. */
const CONE = 1.08;
const SOFTNESS = 0.75;
/** The radius of the spot on the floor, for a bulb one metre above it. */
const SPREAD = 1.25;

const VERTEX = /* glsl */ `
varying vec2 at;
void main() {
  at = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 color;
varying vec2 at;
void main() {
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
  float light = pow(1.0 - min(length(at), 1.0), 2.0) * 0.4;
  // It is added to the page under the canvas: light covers nothing.
  gl_FragColor = vec4(gl_FragColor.rgb * light, 0.0);
}`;

/** The middle of the part that glows, in the model's own space. */
function findBulb(model: THREE.Object3D): THREE.Vector3 | null {
  let bulb: THREE.Vector3 | null = null;
  model.traverse((part) => {
    if (bulb || !(part instanceof THREE.Mesh)) return;
    const { emissive } = part.material;
    if (!emissive || emissive.getHex() === 0) return;
    part.updateWorldMatrix(true, false);
    const box = new THREE.Box3().setFromObject(part);
    bulb = model.worldToLocal(box.getCenter(new THREE.Vector3()));
  });
  return bulb;
}

/** What the bulb of a lamp lights: the things under it, and the floor. */
export class LampLight {
  /** Goes along with the lamp. */
  readonly group = new THREE.Group();
  readonly floor: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly spot: THREE.SpotLight;

  /** None for a model in which nothing glows. */
  static of(model: THREE.Object3D): LampLight | null {
    const bulb = findBulb(model);
    return bulb && new LampLight(bulb);
  }

  private constructor(bulb: THREE.Vector3) {
    this.spot = new THREE.SpotLight("#000000", POWER, 0, CONE, SOFTNESS);
    this.spot.position.copy(bulb);
    this.spot.target.position.set(bulb.x, 0, bulb.z);
    const size = bulb.y * SPREAD * 2;
    this.floor = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: { color: { value: new THREE.Color("#000000") } },
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
      }),
    );
    this.floor.position.set(bulb.x, 0, bulb.z);
    this.group.add(this.spot, this.spot.target, this.floor);
  }

  /** Black is no light at all. */
  setColor(color: string) {
    this.spot.color.set(color);
    this.floor.material.uniforms.color.value.set(color);
  }

  dispose() {
    this.spot.dispose();
    this.floor.geometry.dispose();
    this.floor.material.dispose();
  }
}
