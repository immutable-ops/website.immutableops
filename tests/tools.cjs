const assert = require("node:assert/strict");
const fs = require("node:fs");
module.exports = async function checkTools(page, go) {
  const { tools, upcomingProducts } = await import("../src/toolkit.mjs");
  await page.setViewportSize({ width: 1440, height: 900 });
  await go("products.html");
  assert.equal(
    await page
      .locator(".previews article small", { hasText: "Launching soon" })
      .count(),
    upcomingProducts.length,
  );
  assert.equal(upcomingProducts.length, 9);
  for (const file of ["index.html", "products.html", "assessments.html"]) {
    await go(file);
    const link = page.getByRole("link", { name: /Open OpsAssess/ });
    assert(await link.isVisible());
    assert.equal(await link.getAttribute("href"), "https://assess.immutableops.io/");
  }
  await go("tools.html");
  await page.fill("#tool-search", "Kubernetes");
  assert.equal(await page.locator("[data-group]:visible").count(), 1);
  await page.click('[data-filter="Reliability"]');
  assert.equal(await page.locator("[data-group]:visible").count(), 0);
  await page.click("#clear-search");
  assert.equal(
    await page.locator("[data-group]:visible").count(),
    tools.length + 4,
  );
  const cases = {
    sla: "0h 21m 36s",
    downtime: "USD 2,230.00",
    recovery: "1 of 2",
    kubernetes: "6",
    "cloud-cost": "USD 320.80",
    capacity: "1,347 units",
    "ai-roi": "75%",
    compare: "Option A",
    risk: "12/25 · High",
    cron: "0 9 * * *",
    incident: "0h 25m 0s",
  };
  for (const tool of tools) {
    await go("tool-" + tool.id + ".html");
    const form = page.locator("#tool-form");
    for (const [i, field] of tool.fields.entries()) {
      if (field.example)
        await form.locator("[name=input" + i + "]").fill(field.example);
    }
    await form.locator("[type=submit]").click();
    const output = page.locator("#result");
    assert.equal(await page.locator("#tool-error").innerText(), "", tool.id);
    assert(await page.isVisible("#download"), tool.id);
    if (cases[tool.id])
      assert.equal(
        await output.locator("dd").first().innerText(),
        cases[tool.id],
        tool.id,
      );
    const saved = page.waitForEvent("download");
    await page.click("#download");
    const file = fs.readFileSync(await (await saved).path(), "utf8");
    assert(file.includes(tool.fields[0].label), tool.id);
    if (tool.id === "cron") {
      await page.selectOption("[name=input0]", "Monthly");
      await page.fill("[name=input4]", "31");
      await form.locator("[type=submit]").click();
      const runs = (await output.locator("dd").last().innerText()).split("\n");
      assert.equal(runs.length, 5);
      assert(runs.every((d) => d.endsWith("-31 09:00 UTC")));
    }
    if (tool.id === "sla") {
      await form.locator("[name=input0]").fill("100");
      assert(!(await page.isVisible("#download")));
      await form.locator("[type=submit]").click();
      assert.match(await output.innerText(), /Over budget/);
    }
    if (tool.id === "incident" || tool.id === "kubernetes") {
      const incident = tool.id === "incident";
      await form
        .locator(incident ? "[name=input3]" : "[name=input1]")
        .fill(incident ? "2026-12-14T08:00" : "5000");
      await form.locator("[type=submit]").click();
      assert.match(
        await page.innerText("#tool-error"),
        incident ? /Restoration/ : /exceeds/,
      );
      assert(!(await page.isVisible("#download")));
    }
    if (tool.id === "assets") {
      for (let k = 0; k < 2; k++) {
        for (const [i, field] of tool.fields.entries()) {
          if (field.example)
            await form
              .locator("[name=input" + i + "]")
              .fill(i === 0 ? "=2+2" : field.example);
        }
        await form.locator("[type=submit]").click();
      }
      assert.match(await page.innerText("#tool-error"), /already exists/);
      const csv = page.waitForEvent("download");
      await page.click("#download");
      assert(
        fs.readFileSync(await (await csv).path(), "utf8").includes('"\'=2+2"'),
      );
      await page.locator("#register-rows summary").first().click();
      await page.locator("#register-rows button").first().click();
      assert.equal(await page.locator("#register-rows details").count(), 1);
    }
  }
  console.log(
    "All free tools, downloads, filters, register safeguards and product previews passed",
  );
};
