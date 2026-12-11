import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { extname } from "node:path";

const root = new URL("../", import.meta.url);
const files = [
  ["/", "index.html", "text/html; charset=utf-8"],
  ["/lunar-calendar.js", "lunar-calendar.js", "text/javascript; charset=utf-8"],
  ["/app.js", "app.js", "text/javascript; charset=utf-8"],
  ["/kinship.js", "kinship.js", "text/javascript; charset=utf-8"],
  ["/style.css", "style.css", "text/css; charset=utf-8"],
  ["/favicon.svg", "favicon.svg", "image/svg+xml"],
  ["/banyan.jpg", "banyan.jpg", "image/jpeg"]
];
const fontTypes = {
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2"
};
const fonts = await readdir(new URL("web/fonts/", root), { withFileTypes: true });
for (const font of fonts) {
  const type = fontTypes[extname(font.name)];
  if (!font.isFile() || !type) continue;
  const file = "fonts/" + font.name;
  files.push(["/" + file, file, type]);
}

const assets = {};
for (const [path, file, type] of files) {
  const binary = type === "image/jpeg" || type === "font/woff2";
  const content = await readFile(new URL("web/" + file, root));
  assets[path] = { type, binary, data: content.toString(binary ? "base64" : "utf8") };
}

const worker = await readFile(new URL("worker/index.mjs", root), "utf8");
await mkdir(new URL("dist/server/", root), { recursive: true });
await writeFile(new URL("dist/server/index.js", root), "const assets = " + JSON.stringify(assets) + ";\n" + worker);
