import { mkdirSync, copyFileSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
const files = [
  "CNAME",
  "robots.txt",
  "sitemap.xml",
  "recovery.md",
  "assets/site/manrope.woff2",
  "assets/site/manrope-license.txt",
  "assets/site/share.png",
];
for (const [, url] of readFileSync("sitemap.xml", "utf8").matchAll(
  /<loc>(.*?)<\/loc>/g,
)) {
  const file = new URL(url).pathname.slice(1) || "index.html";
  files.push(file);
  for (const [, asset] of readFileSync(file, "utf8").matchAll(
    /(?:href|src)="(assets\/[\w./-]+)"/g,
  ))
    files.push(asset);
}
mkdirSync("dist");
for (const file of new Set(files)) {
  mkdirSync(dirname("dist/" + file), { recursive: true });
  copyFileSync(file, "dist/" + file);
}
