import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("Divider only renders documented variants", async ({ page }) => {
  for (const name of ["base", "ui-divider"]) {
    const body = await readFile(new URL("../../src/elements/" + name + ".js", import.meta.url), "utf8");
    await page.route("**/__safe-divider/" + name + ".js", route => route.fulfill({ contentType: "text/javascript", body }));
  }
  await page.route("**/__safe-divider/index.html", route => route.fulfill({
    contentType: "text/html",
    body: '<!doctype html><script type="module" src="./ui-divider.js"></script>',
  }));
  await page.goto("/__safe-divider/index.html");
  await page.evaluate(async () => {
    await customElements.whenDefined("uif-divider");
    const divider = document.createElement("uif-divider");
    divider.setAttribute("variant", 'subtle" data-injected="yes');
    document.body.append(divider);
  });
  const divider = page.locator("uif-divider > hr");
  await expect(divider).toHaveClass("uif-divider");
  await expect(page.locator("[data-injected]")).toHaveCount(0);
  await page.locator("uif-divider").evaluate(el => {
    el.setAttribute("variant", "subtle");
    el.setAttribute("orientation", "vertical");
  });
  await expect(divider).toHaveClass("uif-divider subtle");
  await expect(divider).toHaveAttribute("aria-orientation", "vertical");
  await page.locator("uif-divider").evaluate(el => el.removeAttribute("variant"));
  await expect(divider).toHaveClass("uif-divider");
});
