import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("alerts and messages keep untrusted content literal and preserve authored slots", async ({ page }) => {
  const modules = ["base", "ui-inline-alert", "ui-illustrated-message"];
  for (const name of modules) {
    const body = await readFile(new URL("../../src/elements/" + name + ".js", import.meta.url), "utf8");
    await page.route("**/__safe-message/" + name + ".js", route => route.fulfill({ contentType: "text/javascript", body }));
  }
  const scripts = modules.slice(1).map(name => '<script type="module" src="./' + name + '.js"></script>').join("");
  await page.route("**/__safe-message/index.html", route => route.fulfill({ contentType: "text/html", body: "<!doctype html>" + scripts }));
  await page.goto("/__safe-message/index.html");
  const literal = '<img src=x data-injected="yes">';
  await page.evaluate(async literal => {
    await customElements.whenDefined("uif-inline-alert");
    await customElements.whenDefined("uif-illustrated-message");
    const alert = document.createElement("uif-inline-alert");
    alert.setAttribute("title", literal);
    alert.setAttribute("description", literal);
    alert.setAttribute("action-label", literal);
    alert.setAttribute("action-href", "https://[");
    const message = document.createElement("uif-illustrated-message");
    message.setAttribute("preset", "constructor");
    message.setAttribute("heading", literal);
    message.setAttribute("description", literal);
    message.setAttribute("action-label", literal);
    message.setAttribute("action-href", "javascript:void(0)");
    const slotted = document.createElement("uif-illustrated-message");
    slotted.id = "slotted";
    const action = document.createElement("button");
    action.slot = "action";
    action.textContent = "Continue";
    const illustration = document.createElement("span");
    illustration.slot = "illustration";
    illustration.textContent = "Custom";
    slotted.append(action, illustration);
    document.body.append(alert, message, slotted);
    window.authoredSlots = { action, illustration };
    slotted.setAttribute("heading", literal);
  }, literal);
  const alert = page.locator("uif-inline-alert");
  const message = page.locator("uif-illustrated-message").first();
  await expect(alert.locator(".uif-inline-alert-title")).toHaveText(literal);
  await expect(alert.locator(".uif-inline-alert-description")).toHaveText(literal);
  await expect(alert.locator("a")).toHaveText(literal);
  await expect(alert.locator("a")).toHaveAttribute("href", "#");
  await expect(message.locator(".uif-illustrated-message")).toHaveAttribute("data-preset", "empty");
  await expect(message.locator("h2")).toHaveText(literal);
  await expect(message.locator("p")).toHaveText(literal);
  await expect(message.locator("a")).toHaveText(literal);
  await expect(message.locator("a")).toHaveAttribute("href", "#");
  await message.evaluate(el => el.setAttribute("action-href", "/retry"));
  await expect(message.locator("a")).toHaveAttribute("href", "/retry");
  await alert.evaluate(el => el.setAttribute("action-href", "mailto:test@example.com"));
  await expect(alert.locator("a")).toHaveAttribute("href", "mailto:test@example.com");
  await expect(page.locator("#slotted h2")).toHaveText(literal);
  expect(await page.evaluate(() => window.authoredSlots.action === document.querySelector('#slotted [slot="action"]') && window.authoredSlots.illustration === document.querySelector('#slotted [slot="illustration"]'))).toBe(true);
  await expect(page.locator("img, [data-injected]")).toHaveCount(0);
});
