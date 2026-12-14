// Cloudflare Pages only. Other hosts can use the static Markdown links.
import catalog from "../services.json" with { type: "json" };
const pages = new Map(
  catalog.services.map((s) => [
    new URL(s.url).pathname,
    new URL(s.markdown).pathname,
  ]),
);
pages.set("/", "/llms.txt");
function prefersMarkdown(header) {
  const weights = new Map();
  for (const item of header.toLowerCase().split(",")) {
    const [type, ...params] = item.trim().split(";");
    const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    weights.set(type.trim(), q ? Number(q.slice(2)) : 1);
  }
  const md = weights.get("text/markdown") || 0;
  return (
    md > 0 &&
    md <= 1 &&
    md >=
      (weights.get("text/html") ??
        weights.get("text/*") ??
        weights.get("*/*") ??
        0)
  );
}
export async function onRequest({ request, env, next }) {
  const path = pages.get(new URL(request.url).pathname);
  if (!path || !["HEAD", "GET"].includes(request.method)) return next();
  let result;
  if (prefersMarkdown(request.headers.get("Accept") || "")) {
    const asset = await env.ASSETS.fetch(new URL(path, request.url).href, {
      method: request.method,
    });
    if (asset.ok && !asset.headers.get("content-type")?.includes("text/html")) {
      result = new Response(asset.body, asset);
      result.headers.set("Content-Type", "text/markdown; charset=utf-8");
      result.headers.set("Content-Location", path);
      result.headers.set("Cache-Control", "private, no-store");
    }
  }
  if (!result) {
    const html = await next();
    result = new Response(html.body, html);
  }
  result.headers.append("Vary", "Accept");
  return result;
}
