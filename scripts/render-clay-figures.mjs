import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createViteServer } from "vitest/node";

// Takes the still pictures of the clay figures (public/clay) with the code that
// draws them live: the home page shows a picture until its figure is ready.
// Run it after a change in src/business/utils/clay/figures.ts or turntable.ts.

const root = fileURLToPath(new URL("..", import.meta.url));
const outputDirectory = path.join(root, "public", "clay");

const server = await createViteServer({
  root,
  configFile: false,
  appType: "custom",
  logLevel: "warn",
  resolve: { alias: { "@": root } },
  server: { host: "127.0.0.1", port: 0 },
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

  const pictures = await page.evaluate(async () => {
    const { CATEGORY_CLAYS, DARK_FIGURE_COLOR } =
      await import("/src/business/constants/clay.ts");
    const { HERO_FRAME, Turntable } =
      await import("/src/business/utils/clay/turntable.ts");

    const take = (frame, width, figures) => {
      const canvas = document.createElement("canvas");
      const turntable = new Turntable(canvas, { frame });
      turntable.resize(width, width / frame.aspect, 1);

      return figures.flatMap(({ figure, color }) =>
        [
          [figure, color],
          [`${figure}-dark`, DARK_FIGURE_COLOR],
        ].map(([name, clay]) => {
          turntable.show(figure, clay);
          turntable.render();
          return { name, url: canvas.toDataURL("image/webp", 0.9) };
        }),
      );
    };
    const clays = Object.values(CATEGORY_CLAYS);

    return [
      ...take(HERO_FRAME, 1200, clays),
      ...take(
        { aspect: 1, fill: 0.76 },
        720,
        clays.map(({ tileFigure, color }) => ({ figure: tileFigure, color })),
      ),
    ];
  });

  await mkdir(outputDirectory, { recursive: true });
  for (const { name, url } of pictures) {
    const data = Buffer.from(url.split(",")[1], "base64");
    await writeFile(path.join(outputDirectory, `${name}.webp`), data);
    console.log(`${name}.webp: ${Math.round(data.length / 1024)} KB`);
  }
} finally {
  await browser.close();
  await server.close();
}
