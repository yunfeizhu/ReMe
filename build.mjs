import { build } from "./source/reme_studio/node_modules/vite/dist/node/index.js";
import react from "./source/reme_studio/node_modules/@vitejs/plugin-react/dist/index.js";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
const root = import.meta.dirname;
const deps = path.join(root, "source/reme_studio/node_modules");
const output = await build({
  root,
  configFile: false,
  plugins: [react()],
  publicDir: false,
  base: "./",
  resolve: {
    alias: {
      "react-dom": path.join(deps, "react-dom"),
      react: path.join(deps, "react"),
    },
  },
  build: {
    target: "es2023",
    cssTarget: "chrome123",
    cssCodeSplit: false,
    write: false,
    assetsInlineLimit: 2000000,
    rolldownOptions: {
      input: path.join(root, "page.tsx"),
      output: { format: "es", codeSplitting: false },
    },
  },
});
const files = (Array.isArray(output) ? output : [output]).flatMap(
  (r) => r.output,
);
console.log(files.map((f) => f.fileName));
const css = files
  .filter((f) => f.fileName.endsWith(".css"))
  .map((f) => f.source)
  .join("\n");
const js = files
  .filter((f) => f.type === "chunk")
  .map((f) => f.code)
  .join("\n");
const document =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ReMe Studio · Tags</title><style>' +
  css +
  '</style><body><div id="root"></div><script type="module">' +
  js.replace(/<\/script/gi, "<\\/script") +
  "</script></body></html>";
const title = process.argv[2] || "demo";
const shell = await readFile("shell.html", "utf8");
await writeFile(
  title + ".local.html",
  shell.replace("__STUDIO_HTML__", () =>
    JSON.stringify(document).replaceAll("<", "\\u003c"),
  ),
);
