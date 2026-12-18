import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const version of ["before", "after"]) {
    const page = await browser.newPage({
      viewport: { width: 1460, height: 950 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(
      new URL("./" + version + ".local.html", import.meta.url).href,
    );
    const mobile = page.frameLocator("#phone");
    const desktop = page.frameLocator("#desk");
    const next = mobile.getByRole("button", { name: "Next page" });
    const lastFile = "2026-12-10.md";
    const requests = (frame) =>
      frame
        .locator("body")
        .evaluate((body) =>
          body.ownerDocument.defaultView.calls
            .filter((call) => call.job === "list_tag_files")
            .map((call) => call.body.page),
        );
    await page.locator("#shrink:enabled").waitFor();
    await mobile.locator(".timeline-card").nth(99).waitFor();
    await page.locator("#bottom").click();
    assert.equal(
      await mobile.locator(".timeline-card-title").last().innerText(),
      "2026-12-09.md",
    );
    assert.equal(
      await desktop.locator(".timeline-card-title").first().innerText(),
      lastFile,
    );
    assert.deepEqual(await requests(mobile), [1]);
    if (version === "before") {
      assert.equal(await next.count(), 0);
    } else {
      assert.equal(await next.count(), 1);
      await next.click();
      await mobile.getByText(lastFile, { exact: true }).click();
      await mobile.getByText("工作笔记 101", { exact: true }).waitFor();
      assert.deepEqual(await requests(mobile), [1, 2]);
    }
    await desktop.locator(".timeline-card-open").click();
    await desktop.getByText("工作笔记 101", { exact: true }).waitFor();
    await page.locator("#shrink").click();
    await desktop
      .locator(".tag-cloud button .count-badge")
      .getByText("100", { exact: true })
      .waitFor();
    if (version === "before") {
      await desktop.locator(".timeline-empty").waitFor();
      assert.deepEqual(await requests(desktop), [1, 2, 2]);
    } else {
      await desktop.locator(".timeline-card").nth(99).waitFor();
      assert.deepEqual(await requests(desktop), [1, 2, 2, 1]);
    }
    assert.equal(
      await desktop.locator(".timeline-card").count(),
      version === "before" ? 0 : 100,
    );
    assert.equal(await desktop.locator(".pagination").count(), 0);
    assert.equal(
      await desktop.locator(".tag-cloud button").getAttribute("aria-pressed"),
      "true",
    );
    assert.deepEqual(errors, []);
    console.log(version, "mobile and desktop checks passed");
    await page.close();
  }
} finally {
  await browser.close();
}
