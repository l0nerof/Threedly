import { chromium } from "@playwright/test";
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createViteServer } from "vitest/node";

// Takes the covers of the demo models (public/demo/*.webp) from their 3D files
// with the stage that shows them live, so that a cover turns into its model
// without a jump. Run it after a change in src/business/utils/stage, with the
// names of some models to take only theirs.

const root = fileURLToPath(new URL("..", import.meta.url));
const directory = path.join(root, "public", "demo");
const SIZE = 960;
const names = process.argv.slice(2);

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
  const page = await browser.newPage();
  const [url] = server.resolvedUrls.local;
  // An empty page of the server's own is enough to import the modules.
  await page.route(url, (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html>" }),
  );
  await page.goto(url);

  const files = names.length
    ? names.map((name) => `${name}.glb`)
    : (await readdir(directory)).filter((name) => name.endsWith(".glb"));
  for (const file of files) {
    const picture = await page.evaluate(
      async ({ url, size }) => {
        const { loadModel } =
          await import("/src/business/utils/stage/loadModel.ts");
        const { ModelStage } =
          await import("/src/business/utils/stage/modelStage.ts");

        window.stage ??= new ModelStage(document.createElement("canvas"));
        window.stage.resize(size, size, 1);
        window.stage.show(await loadModel(url));
        const blob = await window.stage.picture(size, 1);
        const reader = new FileReader();
        await new Promise((resolve) => {
          reader.onload = resolve;
          reader.readAsDataURL(blob);
        });
        return reader.result;
      },
      { url: `/demo/${file}`, size: SIZE },
    );
    const data = Buffer.from(picture.split(",")[1], "base64");
    const cover = file.replace(/\.glb$/, ".webp");
    await writeFile(path.join(directory, cover), data);
    console.log(`${cover}: ${Math.round(data.length / 1024)} KB`);
  }
} finally {
  await browser.close();
  await server.close();
}
