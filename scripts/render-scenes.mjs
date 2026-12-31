import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { createViteServer } from "vitest/node";
import { scenes } from "./scenes.mjs";

// Takes the pictures of public/scenes with the stage of the home page's room,
// two of each scene: `<name>.webp` is rendered, and `<name>-wire.webp` holds
// its wires as transparency only, so that a page paints them in its own colour
// (a CSS mask). Run it after a change in scripts/scenes.mjs or in
// src/business/utils/{scene,stage}, with the names of some to take only those.

const root = fileURLToPath(new URL("..", import.meta.url));
const directory = path.join(root, "public", "scenes");
const names = process.argv.slice(2);
const picked = scenes.filter(
  ({ name }) => !names.length || names.includes(name),
);

const server = await createViteServer({
  root,
  configFile: false,
  appType: "custom",
  logLevel: "warn",
  resolve: { alias: { "@": root } },
  server: { host: "127.0.0.1", port: 0 },
  // Found on the way, each of these would reload the page.
  optimizeDeps: {
    include: [
      "three",
      ...[
        "loaders/GLTFLoader",
        "postprocessing/Pass",
        "shaders/HorizontalBlurShader",
        "shaders/VerticalBlurShader",
      ].map((name) => `three/examples/jsm/${name}.js`),
    ],
  },
});
await server.listen();
const browser = await chromium.launch();

try {
  await mkdir(directory, { recursive: true });
  const page = await browser.newPage();
  const [url] = server.resolvedUrls.local;
  // An empty page of the server's own is enough to import the modules.
  await page.route(url, (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html>" }),
  );
  await page.goto(url);

  for (const scene of picked) {
    const pictures = await page.evaluate(
      async ({ room, size: [width, height], ...scene }) => {
        const { camera, pieces, reach } = room
          ? (await import("/src/business/constants/rooms.ts"))[room]
          : scene;
        const { loadModel } =
          await import("/src/business/utils/stage/loadModel.ts");
        const { SceneStage } =
          await import("/src/business/utils/scene/sceneStage.ts");
        const stage = new SceneStage(document.createElement("canvas"));
        stage.light(Math.max(reach.x, reach.z) * 1.1);
        // White wires over black solids: how light a point is, is how much of
        // a wire it is.
        const ink = { solid: "#000000", wire: "#ffffff" };
        const paper = Object.fromEntries(
          ["clay", "grid", "axisX", "axisY", "accent", "hint"].map((name) => [
            name,
            "#000000",
          ]),
        );
        stage.setColors({ ...paper, ...ink });
        for (const [
          index,
          { lift = 0, slug, turn, x, z },
        ] of pieces.entries()) {
          const model = await loadModel(`/demo/${slug}.glb`);
          stage.add(`${index}`, model, { x, z, turn, lift });
        }
        // Drawn twice as big: the edges come out smoother than by themselves.
        stage.resize(width, height, 2, { left: 0, top: 0, width, height });
        stage.look(camera);

        const read = async (look) => {
          const blob = await stage.picture(look);
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(blob);
          });
        };
        const taken = [await read("render"), await read("wire")];
        stage.dispose();
        return taken;
      },
      scene,
    );

    const [width] = scene.size;
    const [render, wire] = pictures.map((data) =>
      sharp(Buffer.from(data.split(",")[1], "base64")).resize(width),
    );
    const { size: renderSize } = await render
      .webp({ quality: 84, alphaQuality: 90 })
      .toFile(path.join(directory, `${scene.name}.webp`));
    const { data, info } = await wire
      .flatten({ background: "#000000" })
      .extractChannel("red")
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { size: wireSize } = await sharp({
      create: { ...info, channels: 3, background: "#ffffff" },
    })
      .joinChannel(data, { raw: { ...info, channels: 1 } })
      .webp({ quality: 40, alphaQuality: 60 })
      .toFile(path.join(directory, `${scene.name}-wire.webp`));
    console.log(
      `${scene.name}: ${Math.round(renderSize / 1024)} KB, wires ${Math.round(wireSize / 1024)} KB`,
    );
  }
} finally {
  await browser.close();
  await server.close();
}
