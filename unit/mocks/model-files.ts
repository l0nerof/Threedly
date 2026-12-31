import { readFileSync } from "node:fs";
import { vi } from "vitest";

/** A triangle a metre wide and a metre high. */
const TRIANGLE = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
const TRIANGLE_DATA = `data:application/octet-stream;base64,${Buffer.from(TRIANGLE.buffer).toString("base64")}`;

/** jsdom loads no pictures: these come, unless there is nothing in them. */
export function installPictures() {
  vi.stubGlobal("createImageBitmap", async (picture: Blob) => {
    if (!picture.size) throw new Error("There is no picture");
    return { width: 1, height: 1 };
  });
  vi.spyOn(HTMLImageElement.prototype, "src", "set").mockImplementation(
    function (this: HTMLImageElement, address: string) {
      const outcome = address === "data:," ? "error" : "load";
      setTimeout(() => this.dispatchEvent(new Event(outcome)), 5);
    },
  );
}

export const demoModel = (slug: string) =>
  new File(
    [new Uint8Array(readFileSync(`public/demo/${slug}.glb`))],
    `${slug}.glb`,
  );

/** A glTF of one triangle, lit by the lamp of its editor. */
export function triangleGltf({
  data = TRIANGLE_DATA,
  picture,
}: { data?: string; picture?: string } = {}) {
  const material = picture
    ? { pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }
    : {};

  return new File(
    [
      JSON.stringify({
        asset: { version: "2.0" },
        extensionsUsed: ["KHR_lights_punctual"],
        extensions: { KHR_lights_punctual: { lights: [{ type: "point" }] } },
        scene: 0,
        scenes: [{ nodes: [0, 1] }],
        nodes: [
          { mesh: 0 },
          { extensions: { KHR_lights_punctual: { light: 0 } } },
        ],
        meshes: [
          { primitives: [{ attributes: { POSITION: 0 }, material: 0 }] },
        ],
        materials: [material],
        ...(picture && {
          textures: [{ source: 0 }],
          images: [{ uri: picture }],
        }),
        buffers: [{ uri: data, byteLength: 36 }],
        bufferViews: [{ buffer: 0, byteLength: 36 }],
        accessors: [
          { bufferView: 0, componentType: 5126, count: 3, type: "VEC3" },
        ],
      }),
    ],
    "triangle.gltf",
  );
}

/** A box of 80 × 90 × 40 units, painted with a picture that lies elsewhere. */
export function boxFbx({
  content,
  unit = 1,
}: { content?: string; unit?: number } = {}) {
  return new File(
    [
      `; FBX 7.4.0 project file
FBXHeaderExtension:  {
	FBXHeaderVersion: 1003
	FBXVersion: 7400
}
GlobalSettings:  {
	Version: 1000
	Properties70:  {
		P: "UnitScaleFactor", "double", "Number", "",${unit}
	}
}
Objects:  {
	Geometry: 1001, "Geometry::Box", "Mesh" {
		Vertices: *24 {
			a: -40,0,-20,40,0,-20,40,90,-20,-40,90,-20,-40,0,20,40,0,20,40,90,20,-40,90,20
		}
		PolygonVertexIndex: *24 {
			a: 0,3,2,-2,4,5,6,-8,0,1,5,-5,1,2,6,-6,2,3,7,-7,3,0,4,-8
		}
		GeometryVersion: 124
	}
	Model: 2001, "Model::Box", "Mesh" {
		Version: 232
		Properties70:  {
			P: "Lcl Translation", "Lcl Translation", "", "A",0,0,0
		}
	}
	Material: 3001, "Material::Oak", "" {
		Version: 102
		ShadingModel: "phong"
		Properties70:  {
			P: "DiffuseColor", "Color", "", "A",1,0,0
		}
	}
	Texture: 4001, "Texture::Oak", "" {
		Type: "TextureVideoClip"
		FileName: "C:\\maps\\oak.png"
		RelativeFilename: "maps\\oak.png"
	}
	Video: 5001, "Video::Oak", "Clip" {
		Type: "Clip"
		Filename: "C:\\maps\\oak.png"
		RelativeFilename: "maps\\oak.png"
${content ? `		Content: ,\n		"${content}"\n` : ""}	}
}
Connections:  {
	C: "OO",2001,0
	C: "OO",1001,2001
	C: "OO",3001,2001
	C: "OP",4001,3001, "DiffuseColor"
	C: "OO",5001,4001
}
`,
    ],
    "box.fbx",
  );
}

/** A plate of 2 × 1 units with a leg of the same oak, from an editor with Z up. */
export const plateObj = (head = "") =>
  new File(
    [
      `${head}
v 0 0 0
v 2 0 0
v 2 1 0
v 0 1 0
v 0 0 3
usemtl oak
f 1 2 3 4
usemtl steel
f 1 2 5
o leg
usemtl oak
f 1 4 5
`,
    ],
    "plate.obj",
  );
