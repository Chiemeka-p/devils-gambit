// Builds the single-file game.
//   node build.mjs            -> public/index.html  (web version for Vercel)
//   node build.mjs --artifact -> dist/artifact.html  (claude.ai artifact version: shared leaderboards + live races)
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const artifact = process.argv.includes("--artifact");
const read = (...p) => readFileSync(join(root, ...p), "utf8");

const flags = {};
for (const f of readdirSync(join(root, "flags")).filter((f) => f.endsWith(".svg")).sort()) {
  flags[f.slice(0, -4)] = "data:image/svg+xml;base64," + readFileSync(join(root, "flags", f)).toString("base64");
}

// Function replacers: a plain string replacement would turn "$$" in the code into "$".
const scripts = [read("src", "social.js"), read("src", "train.js"), read("src", "insights.js")].join("\n");
const css = read("src", "style.css"), flagJson = JSON.stringify(flags);
let html = read("src", "game.src.html")
  .replace("/*__SOCIAL__*/", () => scripts)
  .replace("/*__CSS__*/", () => css)
  .replace("/*__FLAGS__*/{}", () => flagJson);

let out;
if (artifact) {
  out = join(root, "dist", "artifact.html");
} else {
  // Standalone web page: proper document, invite links point at wherever the site is hosted.
  html = "<!doctype html>\n<html lang=\"en\">\n" +
    html.replace("<script>", "<script>window.DG_STANDALONE=true;window.DG_SITE_URL=location.origin;</script>\n<script>") +
    "\n</html>\n";
  out = join(root, "public", "index.html");
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(`${Object.keys(flags).length} flags -> ${out} (${(html.length / 1e6).toFixed(2)} MB)`);
