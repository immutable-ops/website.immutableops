const { once } = require("node:events");
const fs = require("node:fs");
const { createServer } = require("node:http");
const assert = require("node:assert/strict");
module.exports = async function booking(page) {
  const { createApi } = await import("../src/api.mjs");
  const web = createServer((req, res) => {
    if (req.url === "/assets/site/config.js") {
      res.setHeader("Content-Type", "application/javascript");
      res.end(
        'window.immutableApi="http://127.0.0.1:' + api.address().port + '"',
      );
    } else if (
      [
        "/consultation.html",
        "/assets/site/app.js",
        "/assets/site/site.css",
      ].includes(req.url)
    ) {
      res.setHeader(
        "Content-Type",
        req.url.endsWith("js")
          ? "application/javascript"
          : req.url.endsWith("css")
            ? "text/css"
            : "text/html",
      );
      res.end(fs.readFileSync("." + req.url));
    } else {
      res.writeHead(404);
      res.end();
    }
  });
  web.listen(0, "127.0.0.1");
  await once(web, "listening");
  const origin = "http://127.0.0.1:" + web.address().port;
  const slot = "2099-01-01T10:00";
  const api = createApi({ origin, filename: ":memory:", slots: [slot] });
  api.listen(0, "127.0.0.1");
  await once(api, "listening");
  try {
    await page.goto(origin + "/consultation.html");
    await page.fill("[name=name]", "Local Test");
    await page.fill("[name=email]", "test@example.org");
    await page.fill("[name=message]", "Synthetic test");
    await page.selectOption("select[name=time]", slot);
    await page.click("[type=submit]");
    await page.waitForSelector("text=Reserved 2099", { timeout: 5000 });
    await page.reload();
    await page.waitForSelector("select[name=time]");
    assert.equal(await page.locator("select[name=time] option").count(), 1);
    console.log("Local API booking and refreshed availability passed");
  } finally {
    api.close();
    web.close();
  }
};
