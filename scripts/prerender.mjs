// Inserts the server-rendered page into dist/index.html (run after `vite build` and the SSR build).
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const ssr = resolve("dist-ssr/entry-server.js");
const { render } = await import(pathToFileURL(ssr).href);
const file = resolve("dist/index.html");
const html = readFileSync(file, "utf8");
const app = render();
if (!html.includes('<div id="root"></div>')) throw new Error("root element not found in dist/index.html");
writeFileSync(file, html.replace('<div id="root"></div>', `<div id="root">${app}</div>`));
rmSync(resolve("dist-ssr"), { recursive: true, force: true });
console.log(`prerendered ${app.length} characters into dist/index.html`);
