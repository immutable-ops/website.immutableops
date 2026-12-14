// Check the packaged artifact by default. Use --live after production rollout.
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { discoveryFiles, localFile, site } from "../src/discovery.mjs";

const live = process.argv.includes("--live");
async function verify(file, url = site + file) {
  const expected = readFileSync(file, "utf8").trim();
  if (!live) {
    let actual = readFileSync("dist/" + file, "utf8").trim();
    if (file === "index.html")
      actual = actual.replace(
        /<meta name="(?:google-site-verification|msvalidate\.01)" content="[a-zA-Z0-9_-]+">/g,
        "",
      );
    assert.equal(actual, expected, file);
    return;
  }
  const response = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, 200, url);
  const body = await response.text();
  if (file.endsWith(".html")) {
    assert(body.includes('rel="canonical" href="' + url + '"'), url);
    assert(body.includes('href="services.json"'), url);
  } else {
    assert(!response.headers.get("content-type")?.includes("text/html"), url);
    assert.equal(body.trim(), expected, url);
  }
}

for (const file of ["robots.txt", "sitemap.xml", ...discoveryFiles])
  await verify(file);
for (const [, url] of readFileSync("sitemap.xml", "utf8").matchAll(
  /<loc>(.*?)<\/loc>/g,
)) {
  await verify(localFile(url), url);
}
console.log(
  live ? "Public discovery checks passed" : "Packaged discovery checks passed",
);
