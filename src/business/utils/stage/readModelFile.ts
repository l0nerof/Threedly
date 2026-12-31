import type { ViewableModelExtension } from "@/src/business/types/modelUpload";
import {
  type ModelSize,
  measureModel,
} from "@/src/business/utils/stage/measureModel";
import * as THREE from "three";

/** The axis of the file that looks up. */
export type ModelUp = "y" | "z";

/** A model read from a file, which itself has not left this device. */
export type ReadModel = {
  /** Stands as it should and is in metres, as far as the file tells. */
  object: THREE.Object3D;
  size: ModelSize;
  up: ModelUp;
  /** Whether the file tells what its units and its upper axis are. */
  isMetric: boolean;
  isUpKnown: boolean;
  triangles: number;
  materials: number;
  /** Files that it points to: whoever has only this one goes without them. */
  missing: string[];
};

/** A file that has nothing to show, or not all of it. */
export class ModelFileError extends Error {
  readonly missing: string[];

  constructor(missing: string[], cause?: unknown) {
    super("There is no model to show in this file", { cause });
    this.missing = missing;
  }
}

type ParsedFile = {
  object: THREE.Object3D;
  /** Metres in a unit of the file, when it tells. */
  unit?: number;
  isUpKnown?: boolean;
  /** Files that the loader does not ask for itself. */
  links?: string[];
};
type ParseFile = (
  file: Blob,
  manager: THREE.LoadingManager,
) => Promise<ParsedFile>;

const parseGltf: ParseFile = async (file, manager) => {
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
    import("three/examples/jsm/loaders/GLTFLoader.js"),
    import("three/examples/jsm/libs/meshopt_decoder.module.js"),
  ]);
  const { scene } = await new GLTFLoader(manager)
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(await file.arrayBuffer(), "");
  return { object: scene, unit: 1, isUpKnown: true };
};

const parseFbx: ParseFile = async (file, manager) => {
  const { FBXLoader } = await import("three/examples/jsm/loaders/FBXLoader.js");
  const object = new FBXLoader(manager).parse(await file.arrayBuffer(), "");
  const { unitScaleFactor } = object.userData;
  // The file counts in centimetres.
  return { object, unit: unitScaleFactor && unitScaleFactor / 100 };
};

const parseObj: ParseFile = async (file, manager) => {
  const { OBJLoader } = await import("three/examples/jsm/loaders/OBJLoader.js");
  const object: THREE.Group & { materialLibraries?: string[] } = new OBJLoader(
    manager,
  ).parse(await file.text());
  return { object, links: object.materialLibraries };
};

const PARSERS: Record<ViewableModelExtension, ParseFile> = {
  glb: parseGltf,
  gltf: parseGltf,
  fbx: parseFbx,
  obj: parseObj,
};

/** "C:\maps\oak%20wood.png" is "oak wood.png". */
function linkedFileName(link: string) {
  const name = link.split(/[\\/]/).at(-1) ?? link;
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

/** A texture whose picture has not come would paint its part black. */
const loaded = (texture: THREE.Texture | null) =>
  texture?.image ? texture : null;

/** Old materials answer to the light of the stage otherwise than the new. */
function renew(material: THREE.Material) {
  if (
    !(material instanceof THREE.MeshPhongMaterial) &&
    !(material instanceof THREE.MeshLambertMaterial)
  )
    return material;
  const { color, emissive, name, opacity, side, transparent, vertexColors } =
    material;
  return new THREE.MeshStandardMaterial({
    ...{ color, emissive, name, opacity, side, transparent, vertexColors },
    map: loaded(material.map),
    alphaMap: loaded(material.alphaMap),
    aoMap: loaded(material.aoMap),
    emissiveMap: loaded(material.emissiveMap),
    normalMap: loaded(material.normalMap),
    roughness: 0.7,
  });
}

/** Gets the parts ready for the stage and counts what they are made of. */
function dressParts(object: THREE.Object3D) {
  const materials = new Map<THREE.Material, THREE.Material>();
  let triangles = 0;
  const dress = (material: THREE.Material) => {
    const dressed = materials.get(material) ?? renew(material);
    materials.set(material, dressed);
    return dressed;
  };

  object.traverse((part) => {
    // The stage has a light of its own.
    if (part instanceof THREE.Light) part.visible = false;
    if (!(part instanceof THREE.Mesh)) return;
    const { attributes, index } = part.geometry;
    const copies = part instanceof THREE.InstancedMesh ? part.count : 1;
    triangles +=
      ((index?.count ?? attributes.position?.count ?? 0) / 3) * copies;
    // Without them light would fall on all the sides alike.
    if (!attributes.normal) part.geometry.computeVertexNormals();
    part.material = Array.isArray(part.material)
      ? part.material.map(dress)
      : dress(part.material);
  });

  return { materials: materials.size, triangles: Math.floor(triangles) };
}

function stand(content: THREE.Object3D, up: ModelUp, unit: number) {
  const object = new THREE.Group();
  object.add(content);
  object.scale.setScalar(unit);
  object.rotation.x = up === "z" ? -Math.PI / 2 : 0;
  return { object, size: measureModel(object), up };
}

/** The same model with the other axis up. */
export function turnUp(model: ReadModel, up: ModelUp): ReadModel {
  const { children, scale } = model.object;
  return { ...model, ...stand(children[0], up, scale.x) };
}

/**
 * Reads a model in the browser. Nothing is asked from the network, even when
 * the file points there: such links are only named in `missing`.
 */
export async function readModelFile(
  file: Blob,
  extension: ViewableModelExtension,
): Promise<ReadModel> {
  const missing = new Set<string>();
  const manager = new THREE.LoadingManager();
  let isLoading = false;
  let finish = () => {};
  manager.onStart = () => {
    isLoading = true;
  };
  manager.onLoad = () => {
    isLoading = false;
    finish();
  };
  manager.setURLModifier((url) => {
    if (/^(blob|data):/.test(url)) return url;
    // The loader of FBX asks so for a texture that has no picture at all.
    if (url !== "undefined") missing.add(linkedFileName(url));
    return "data:,";
  });

  try {
    const { isUpKnown, links, object, unit } = await PARSERS[extension](
      file,
      manager,
    );
    for (const link of links ?? []) missing.add(linkedFileName(link));
    // The pictures inside an FBX come after the model.
    if (isLoading)
      await new Promise<void>((resolve) => {
        finish = resolve;
      });
    const counts = dressParts(object);
    const model: ReadModel = {
      ...counts,
      ...stand(object, "y", unit ?? 1),
      isMetric: unit !== undefined,
      isUpKnown: isUpKnown ?? false,
      missing: [...missing],
    };
    const { width, depth, height } = model.size;
    const reach = Math.hypot(width, depth, height);
    if (!counts.triangles || !(reach > 0) || !Number.isFinite(reach))
      throw new Error("The file has no surfaces");
    return model;
  } catch (error) {
    throw new ModelFileError([...missing], error);
  }
}
