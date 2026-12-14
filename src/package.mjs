import { localFile, discoveryFiles } from "./discovery.mjs";
import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const files = [
  ...discoveryFiles,
  "404.html",
  "immutableops-profile.pdf",
  "_headers",
  "assets/brand/emblem.png",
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
  const file = localFile(url);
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

// These public ownership tokens belong to a deployment, not to source HTML.
const verification = [
  ["google-site-verification", process.env.GOOGLE_SITE_VERIFICATION],
  ["msvalidate.01", process.env.BING_SITE_VERIFICATION],
].filter(([, token]) => token);
if (verification.length) {
  const tags = verification.map(([name, token]) => {
    if (!/^[a-zA-Z0-9_-]{8,256}$/.test(token))
      throw Error("Invalid " + name + " verification token");
    return `<meta name="${name}" content="${token}">`;
  });
  const home = "dist/index.html";
  writeFileSync(
    home,
    readFileSync(home, "utf8").replace("</head>", tags.join("") + "</head>"),
  );
}
if (process.env.BOOKING_URL) {
  const url = new URL(process.env.BOOKING_URL);
  if (url.protocol !== "https:" || url.username || url.password)
    throw Error("Expected public HTTPS booking URL");
  const config = "dist/assets/site/config.js";
  writeFileSync(
    config,
    readFileSync(config, "utf8") +
      "\nwindow.bookingURL=" +
      JSON.stringify(url.href) +
      ";\n",
  );
}

if (process.env.PUBLIC_API_ORIGIN) {
  const api = new URL(process.env.PUBLIC_API_ORIGIN);
  if (api.protocol !== "https:" || api.origin !== process.env.PUBLIC_API_ORIGIN)
    throw Error("Expected an HTTPS API origin without a trailing slash");
  const config = "dist/assets/site/config.js";
  writeFileSync(
    config,
    readFileSync(config, "utf8") +
      "\nwindow.immutableApi=" +
      JSON.stringify(api.origin) +
      ";\n",
  );
}
