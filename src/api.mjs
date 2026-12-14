import { localFile } from "./discovery.mjs";
// Optional single-host service. Serve behind a same-site TLS reverse proxy.
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { services, specialties } from "./content.mjs";

export function createApi({ origin, filename, slots = [] }) {
  const db = new DatabaseSync(filename);
  db.exec(`CREATE TABLE IF NOT EXISTS requests(
 reference TEXT PRIMARY KEY, created INTEGER, name TEXT, email TEXT,
 topic TEXT, message TEXT, slot TEXT UNIQUE);
 CREATE TABLE IF NOT EXISTS totals(day TEXT, page TEXT, views INTEGER, PRIMARY KEY(day,page));`);
  const referrals = new Set([
    "unknown",
    "internal",
    "other",
    "chatgpt",
    "claude",
    "perplexity",
    "gemini",
    "copilot",
  ]);
  db.exec(
    "CREATE TABLE IF NOT EXISTS referrals(day TEXT, page TEXT, source TEXT, views INTEGER, PRIMARY KEY(day,page,source))",
  );
  const pages = new Set(
    [
      ...readFileSync("sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g),
    ].flatMap((m) => [
      localFile(m[1]),
      new URL(m[1]).pathname.slice(1) || "index.html",
    ]),
  );
  const topics = new Set([
    "general",
    ...[...services, ...specialties].map((s) => s.id),
  ]);
  const available = () =>
    slots.filter(
      (t) =>
        /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t) &&
        Date.parse(t + ":00+03:00") > Date.now() &&
        !db.prepare("SELECT 1 FROM requests WHERE slot=?").get(t),
    );
  const limits = new Map();
  let reset = 0;
  const server = createServer(async (req, res) => {
    const reply = (code, data = {}) => {
      res.writeHead(code, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(data));
    };
    if (req.headers.origin !== origin) return reply(403);
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST");
    if (req.method === "OPTIONS") return reply(204);
    if (req.method === "GET" && req.url === "/slots")
      return reply(200, { slots: available() });
    if (req.method !== "POST" || !["/view", "/enquiry"].includes(req.url))
      return reply(404);
    if (req.headers["content-type"] !== "application/json") return reply(415);
    if (Date.now() > reset) {
      limits.clear();
      reset = Date.now() + 60000;
    }
    // The proxy must overwrite X-Real-IP. The listener is loopback only.
    const key =
      req.url + " " + (req.headers["x-real-ip"] || req.socket.remoteAddress);
    const count = (limits.get(key) || 0) + 1;
    if (count > (req.url === "/view" ? 90 : 5) || limits.size > 10000)
      return reply(429);
    limits.set(key, count);
    let data;
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 4096) return reply(413);
        chunks.push(chunk);
      }
      data = JSON.parse(Buffer.concat(chunks).toString());
      if (!data || typeof data !== "object") return reply(400);
    } catch {
      return reply(400);
    }
    try {
      if (req.url === "/view") {
        const source = data.source ?? "unknown";
        if (!pages.has(data.page) || !referrals.has(source)) return reply(400);
        const page = data.page.replace(/\.html$/, "") || "index";
        db.exec("BEGIN IMMEDIATE");
        try {
          db.prepare(
            "INSERT INTO referrals VALUES(date('now'),?,?,1) ON CONFLICT(day,page,source) DO UPDATE SET views=views+1",
          ).run(page + ".html", source);
          db.prepare(
            "INSERT INTO totals VALUES(date('now'),?,1) ON CONFLICT(day,page) DO UPDATE SET views=views+1",
          ).run(page + ".html");
          db.exec("COMMIT");
        } catch (error) {
          db.exec("ROLLBACK");
          throw error;
        }
        return reply(200, { ok: true });
      }
      const { name, email, topic, message, time, website } = data;
      if (
        website !== "" ||
        !topics.has(topic) ||
        typeof time !== "string" ||
        typeof name !== "string" ||
        typeof message !== "string" ||
        typeof email !== "string" ||
        !name.trim() ||
        !message.trim() ||
        name.length > 80 ||
        message.length > 600 ||
        email.length > 150 ||
        !/^\S+@[^\s@]+\.[^\s@]+$/.test(email)
      )
        return reply(400);
      if (time && !available().includes(time)) return reply(409);
      const reference = randomUUID();
      db.prepare("INSERT INTO requests VALUES(?,?,?,?,?,?,?)").run(
        reference,
        Date.now(),
        name,
        email,
        topic,
        message,
        time || null,
      );
      return reply(201, { reference });
    } catch {
      return reply(500);
    }
  });
  server.on("close", () => db.close());
  return server;
}
if (import.meta.main) {
  process.umask(0o077);
  const { SITE_ORIGIN, INBOX_DB, SLOTS = "" } = process.env;
  if (!SITE_ORIGIN || !INBOX_DB)
    throw Error("Set SITE_ORIGIN and INBOX_DB outside the public site");
  createApi({
    origin: SITE_ORIGIN,
    filename: INBOX_DB,
    slots: [...new Set(SLOTS.split(","))],
  }).listen(8787, "127.0.0.1");
}
