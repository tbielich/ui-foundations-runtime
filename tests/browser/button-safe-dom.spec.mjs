import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("Button and ButtonGroup render untrusted content as data", async ({ page }) => {
  await page.goto("/patterns/button/");
  // Load the exact source modules without relying on generated assets.
  const base = await readFile(new URL("../../src/elements/base.js", import.meta.url), "utf8");
  const button = await readFile(new URL("../../src/elements/ui-button.js", import.meta.url), "utf8");
  await page.route("**/__button-test/base.js", route => route.fulfill({ contentType: "text/javascript", body: base }));
  await page.route("**/__button-test/ui-button.js", route => route.fulfill({ contentType: "text/javascript", body: button }));
  // A fresh document prevents existing custom-element registrations masking the source.
  await page.route("**/__button-test/index.html", route => route.fulfill({ contentType: "text/html", body: '<!doctype html><script type="module" src="./ui-button.js"></script>' }));
  await page.goto("/__button-test/index.html");
  await page.evaluate(async () => {
    await customElements.whenDefined("uif-button");
    const group = document.createElement("uif-button-group");
    group.setAttribute("aria-label", 'Group" data-injected="yes');
    const button = document.createElement("uif-button");
    button.textContent = '<img src=x onerror="window.injected=true">';
    button.setAttribute("aria-label", 'Label" data-injected="yes');
    button.setAttribute("start-icon", 'x" data-injected="yes');
    button.setAttribute("type", 'invalid');
    group.append(button);
    document.body.append(group);
    window.originalButton = button;
    group.setAttribute("orientation", "vertical");
    button.setAttribute("variant", "outline");
  });
  const control = page.locator("uif-button > button");
  await expect(control).toHaveText('<img src=x onerror="window.injected=true">');
  await expect(control).toHaveAttribute("aria-label", 'Label" data-injected="yes');
  await expect(control).toHaveAttribute("type", "button");
  await expect(control).toHaveClass(/outline/);
  await expect(page.locator("uif-button-group > div")).toHaveAttribute("aria-label", 'Group" data-injected="yes');
  await expect(page.locator("uif-button-group > div")).toHaveAttribute("data-orientation", "vertical");
  await expect(page.locator("uif-button-group .uif-button-group")).toHaveCount(1);
  await expect(page.locator("uif-button-group .uif-button-group .uif-button-group")).toHaveCount(0);
  await expect(page.locator("img, [data-injected], uif-button .uif-icon")).toHaveCount(0);
  expect(await page.evaluate(() => window.originalButton === document.querySelector("uif-button"))).toBe(true);
  await page.evaluate(() => document.querySelector("uif-button").setAttribute("start-icon", "search"));
  await expect(page.locator("uif-button .uif-icon")).toHaveCount(1);
  await page.evaluate(() => document.querySelector("uif-button").setAttribute("disabled", ""));
  await expect(control).toBeDisabled();
});
