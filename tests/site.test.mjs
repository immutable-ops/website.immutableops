import { tools } from "../src/toolkit.mjs";
import { localFile } from "../src/discovery.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { once } from "node:events";
import { createApi } from "../src/api.mjs";

test("published routes, metadata, local assets and anchors", () => {
  const pages = [
    ...readFileSync("sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g),
  ];
  assert.equal(pages.length, 21 + tools.length);
  for (const [, url] of pages) {
    const file = localFile(url);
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
  assert.equal(
    (await call("view", { page: "cloud", source: "chatgpt" })).status,
    200,
  );
  assert.equal(
    (
      await call("view", {
        page: "cloud",
        source: "https://example.org/private",
      })
    ).status,
    400,
  );
});

test("service references agree across HTML, structured data, JSON and Markdown", () => {
  const read = (file) => readFileSync(file, "utf8");
  const json = JSON.parse(read("services.json"));
  const graph = (html) =>
    JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/)[1])[
      "@graph"
    ];
  const org = graph(read("index.html")).find(
    (node) => node["@type"] === "Organization",
  );
  assert.equal(org.name, "ImmutableOps");
  const offers = org.hasOfferCatalog.itemListElement;
  assert.equal(offers.length, 12);
  assert.equal(new Set(json.services.map((s) => s.url)).size, 12);
  assert(!read("sitemap.xml").includes(".html"));
  assert(read("llms.txt").startsWith("# ImmutableOps"));
  assert(read("llms.txt").includes("Fictional examples"));
  for (const s of json.services) {
    const html = read(localFile(s.url));
    const guide = new URL(s.markdown).pathname.slice(1);
    const entity = graph(html).find((node) => node["@type"] === "Service");
    assert.deepEqual(entity, offers.find((o) => o.url === s.url).itemOffered);
    assert.equal(entity.provider["@id"], org["@id"]);
    assert.equal(entity.name, s.name);
    assert(html.includes('type="text/markdown" href="' + guide + '"'));
    assert(read("llms.txt").includes("](" + s.url + ")"));
    for (const value of [
      s.name,
      s.summary,
      s.approach,
      s.deliverables,
      s.engagement,
    ]) {
      for (const text of [html, read(guide), read("llms-full.txt")])
        assert(text.includes(value), value);
    }
    assert(read(guide).includes(s.consultation));
  }
  for (const article of graph(read("insights.html")).find(
    (node) => node.hasPart,
  ).hasPart) {
    assert(
      read("insights.html").includes(
        'id="' + new URL(article.url).hash.slice(1) + '"',
      ),
    );
  }
});

test("Cloudflare Markdown negotiation respects explicit media preferences", async () => {
  const { onRequest } = await import("../functions/_middleware.js");
  const get = (accept, path = "/payments") =>
    onRequest({
      request: new Request("https://immutableops.io" + path, {
        headers: { Accept: accept },
      }),
      env: {
        ASSETS: {
          fetch: async (url) =>
            new Response(readFileSync(new URL(url).pathname.slice(1), "utf8")),
        },
      },
      next: async () => new Response("HTML"),
    });
  const catalog = JSON.parse(readFileSync("services.json", "utf8"));
  for (const service of catalog.services) {
    const response = await get("text/markdown", new URL(service.url).pathname);
    assert.equal(
      response.headers.get("content-location"),
      new URL(service.markdown).pathname,
    );
    assert.equal(
      await response.text(),
      readFileSync(new URL(service.markdown).pathname.slice(1), "utf8"),
    );
  }
  assert.equal(
    await (await get("text/markdown", "/")).text(),
    readFileSync("llms.txt", "utf8"),
  );
  const md = await get("text/markdown");
  assert.match(md.headers.get("content-type"), /^text\/markdown/);
  assert.equal(md.headers.get("vary"), "Accept");
  assert.match(await md.text(), /# Payments infrastructure/);
  for (const accept of [
    "*/*",
    "text/html",
    "text/markdown;q=0",
    "text/html, text/markdown;q=0.3",
  ])
    assert.equal(await (await get(accept)).text(), "HTML");
  assert.equal(await (await get("text/markdown", "/privacy")).text(), "HTML");
});

test("MCP only returns the catalogue and a reviewable consultation link", async () => {
  const { handle } = await import("../src/mcp.mjs");
  const call = (name, args = {}) =>
    handle({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name, arguments: args },
    });
  assert.equal(
    JSON.parse(call("list_services").result.content[0].text).length,
    12,
  );
  assert.equal(
    JSON.parse(
      call("consultation_link", { service: "cloud" }).result.content[0].text,
    ).consultation,
    "https://immutableops.io/consultation?service=cloud",
  );
  assert.equal(call("book").error.code, -32602);
  assert.equal(
    call("consultation_link", { service: "unknown" }).error.code,
    -32602,
  );
});
