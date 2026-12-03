import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("resource components render literal data and reject executable URL schemes", async ({ page }) => {
  const modules = ["base", "ui-link", "ui-icon", "ui-avatar"];
  for (const name of modules) {
    const body = await readFile(new URL("../../src/elements/" + name + ".js", import.meta.url), "utf8");
    await page.route("**/__safe-resource/" + name + ".js", route => route.fulfill({ contentType: "text/javascript", body }));
  }
  const scripts = modules.slice(1).map(name => '<script type="module" src="./' + name + '.js"></script>').join("");
  await page.route("**/__safe-resource/index.html", route => route.fulfill({ contentType: "text/html", body: "<!doctype html>" + scripts }));
  await page.goto("/__safe-resource/index.html");
  const literal = '<img src=x data-injected="yes">';
  const attr = 'label" data-injected="yes';
  await page.evaluate(async ({ literal, attr }) => {
    for (const kind of ["link", "icon", "avatar"]) await customElements.whenDefined("uif-" + kind);
    const link = document.createElement("uif-link");
    link.textContent = literal;
    link.setAttribute("href", "javascript:void(0)");
    link.setAttribute("start-icon", attr);
    const icon = document.createElement("uif-icon");
    icon.setAttribute("name", "search");
    icon.setAttribute("label", attr);
    icon.setAttribute("src", "javascript:void(0)");
    const avatar = document.createElement("uif-avatar");
    avatar.setAttribute("initials", literal);
    avatar.setAttribute("alt", attr);
    avatar.setAttribute("src", "javascript:void(0)");
    document.body.append(link, icon, avatar);
  }, { literal, attr });
  const link = page.locator("uif-link a");
  await expect(link).toHaveText(literal);
  await expect(link).not.toHaveAttribute("href", /.+/);
  await expect(link).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator("uif-link .uif-icon")).toHaveCount(0);
  await expect(page.locator("uif-icon > span")).toHaveCount(0);
  await expect(page.locator("uif-avatar .uif-avatar-initials")).toHaveText(literal);
  await expect(page.locator("uif-avatar > span")).toHaveAttribute("aria-label", attr);
  await expect(page.locator("img, [data-injected]")).toHaveCount(0);
  await page.locator("uif-link").evaluate(el => el.setAttribute("href", "/about"));
  await expect(link).toHaveAttribute("href", "/about");
  await page.locator("uif-icon").evaluate(el => el.removeAttribute("src"));
  await expect(page.locator("uif-icon > span")).toHaveAttribute("aria-label", attr);
  await page.route("**/photo.jpg", route => route.fulfill({ status: 204 }));
  await page.locator("uif-avatar").evaluate(el => el.setAttribute("src", "/photo.jpg"));
  await expect(page.locator("uif-avatar img")).toHaveAttribute("src", "/photo.jpg");
  await expect(page.locator("[data-injected]")).toHaveCount(0);
});
