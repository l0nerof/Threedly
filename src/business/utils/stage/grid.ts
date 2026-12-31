import * as THREE from "three";

const VERTEX = /* glsl */ `
varying vec2 at;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  at = world.xz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 color;
uniform float cell;
uniform float reach;
varying vec2 at;

float lines(vec2 point, float size) {
  vec2 cells = point / size;
  vec2 far = abs(fract(cells - 0.5) - 0.5) / fwidth(cells);
  return 1.0 - min(min(far.x, far.y), 1.0);
}

void main() {
  float ink = max(lines(at, cell) * 0.22, lines(at, cell * 4.0) * 0.42);
  float fade = 1.0 - smoothstep(reach * 0.25, reach, length(at));
  gl_FragColor = vec4(color, ink * fade);
  #include <colorspace_fragment>
}`;

/** The floor of a 3D editor: a grid that fades out away from the model. */
export function createGrid() {
  const grid = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        color: { value: new THREE.Color() },
        cell: { value: 0.25 },
        reach: { value: 1 },
      },
    }),
  );
  grid.position.y = -0.0005;
  grid.renderOrder = -1;
  return grid;
}
