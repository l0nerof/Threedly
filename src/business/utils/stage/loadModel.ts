import type { Object3D } from "three";

/** Files parsed lately: a card under the pointer again shows its at once. */
const KEPT = 16;
const loaded = new Map<string, Promise<Object3D>>();

async function parseGltf(data: ArrayBuffer | string): Promise<Object3D> {
  const { GLTFLoader } =
    await import("three/examples/jsm/loaders/GLTFLoader.js");
  return (await new GLTFLoader().parseAsync(data, "")).scene;
}

async function fetchModel(url: string): Promise<Object3D> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return parseGltf(await response.arrayBuffer());
}

/** Reads a GLB. The object is shared: put a clone of it in a scene. */
export function loadModel(url: string): Promise<Object3D> {
  const model = loaded.get(url) ?? fetchModel(url);
  // Last in, last out: Map keeps the order in which its keys were set.
  loaded.delete(url);
  loaded.set(url, model);
  model.catch(() => loaded.delete(url));
  for (const oldest of loaded.keys()) {
    if (loaded.size <= KEPT) break;
    loaded.delete(oldest);
  }
  return model;
}
