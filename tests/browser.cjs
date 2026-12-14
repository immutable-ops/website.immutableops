const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const base = pathToFileURL(process.cwd() + "/").href;
    const go = (file) => page.goto(base + file);
    const { localFile } = await import("../src/discovery.mjs");
    const pages = [
      ...fs.readFileSync("sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g),
    ].map((m) => localFile(m[1]));
    for (const width of [320, 390, 768, 1024, 1121, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const file of [320, 1440].includes(width)
        ? pages
        : [
            "index.html",
            "assessments.html",
            "consultation.html",
            "tools.html",
            "products.html",
            "tool-assets.html",
            "tool-sla.html",
          ]) {
        await go(file);
        await page.evaluate(() => document.fonts.ready);
        const fit = await page.evaluate(
          () =>
            document.body.scrollWidth <= innerWidth &&
            Array.from(document.images).every((i) => i.naturalWidth > 0),
        );
        assert(fit, file + " at " + width);
      }
      console.log("Layout passed", width);
    }
    await go("index.html");
    await page.click('[data-topic="3"]');
    assert(await page.isVisible('[data-panel="3"]'));
    await page.click("#theme");
    await page.reload();
    assert.equal(await page.getAttribute("html", "data-theme"), "dark");
    await page.click("#theme");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click("#menu");
    await page.keyboard.press("Escape");
    assert(!(await page.isVisible("nav")));
    await go("assessments.html");
    for (const key of ["Cloud", "Fraud", "AI", "DevSecOps"]) {
      await page.click('.filters a[href="#' + key + '"]');
      const quiz = page.locator("#" + key);
      for (let i = 0; i < 5; i++)
        await quiz.locator("input[name=q" + i + '][value="1"]').check();
      await quiz.locator("[type=submit]").click();
      assert.match(await quiz.locator("[role=status]").innerText(), /50%/);
      const download = page.waitForEvent("download");
      await quiz.locator("[download]").click();
      assert.match(
        fs.readFileSync(await (await download).path(), "utf8"),
        /Recommended actions/,
      );
      await quiz.locator("[type=reset]").click();
      assert.equal(await quiz.locator("[role=status]").innerText(), "");
    }
    await go("payments.html");
    await page.locator(".flow button").last().click();
    assert.match(
      await page.locator(".walk p:visible").innerText(),
      /settlement records/,
    );
    await page.locator(".flow button").first().focus();
    await page.keyboard.press("Enter");
    assert.match(
      await page.locator(".walk p:visible").innerText(),
      /stable business reference/,
    );
    await go("consultation.html?service=ai");
    assert.equal(await page.inputValue("[name=topic]"), "ai");
    assert.match(await page.innerText("#mode"), /draft/);
    await require("./booking.cjs")(page);
    await require("./tools.cjs")(page, go);
    assert.deepEqual(errors, []);
    console.log(
      "Navigation, theme, filters, assessments, downloads and topic routing passed",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
