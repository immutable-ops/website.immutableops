import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { once } from "node:events";
import { createApi } from "../src/api.mjs";

test("published routes, metadata, local assets and anchors", () => {
  const pages = [
    ...readFileSync("sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g),
  ];
  assert.equal(pages.length, 19);
  for (const [, url] of pages) {
    const file = new URL(url).pathname.slice(1) || "index.html";
    const html = readFileSync(file, "utf8");
    assert.equal(html.match(/<h1>/g)?.length, 1);
    assert(html.includes('rel="canonical" href="' + url + '"'));
    assert(html.includes('property="og:image"'));
    JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/)[1]);
    for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https:|mailto:)/.test(value)) continue;
      const [path, hash] = value.split("#");
      const target = path.split("?")[0] || file;
      assert(existsSync(target), file + " → " + target);
      if (hash)
        assert(
          readFileSync(target, "utf8").includes('id="' + hash + '"'),
          file + " → " + value,
        );
    }
  }
});
test("booking conflicts, input checks, rate limiting and anonymous totals", async (t) => {
  const origin = "https://immutableops.io";
  const slot = "2099-01-01T10:00";
  const server = createApi({ origin, filename: ":memory:", slots: [slot] });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const call = (path, data, from = origin) =>
    fetch("http://127.0.0.1:" + server.address().port + "/" + path, {
      headers: { Origin: from, "Content-Type": "application/json" },
      method: data ? "POST" : "GET",
      body: JSON.stringify(data),
    });
  assert.equal(
    (await call("slots", undefined, "https://example.org")).status,
    403,
  );
  assert.deepEqual(await (await call("slots")).json(), { slots: [slot] });
  const form = {
    name: "Test",
    email: "test@example.org",
    time: slot,
    topic: "ai",
    message: "Test",
    website: "",
  };
  assert.equal(
    (await call("enquiry", { ...form, website: "spam" })).status,
    400,
  );
  assert.equal(
    (await call("enquiry", { ...form, time: "2020-01-01T12:00" })).status,
    409,
  );
  const submissions = await Promise.all([
    call("enquiry", form),
    call("enquiry", form),
  ]);
  assert.deepEqual(submissions.map((r) => r.status).sort(), [201, 409]);
  assert.deepEqual(await (await call("slots")).json(), { slots: [] });
  assert.equal((await call("enquiry", { ...form, time: "" })).status, 201);
  assert.equal((await call("enquiry", form)).status, 429);
  assert.equal(
    (await call("view", { page: "index.html?secret=1" })).status,
    400,
  );
  assert.equal((await call("view", { page: "index.html" })).status, 200);
});
