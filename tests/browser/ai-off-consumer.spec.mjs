import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));

test("AI-off: installed tarball works in an isolated consumer", async ({ page }) => {
  test.setTimeout(120_000);
  const workspace = mkdtempSync(path.join(tmpdir(), "uif-consumer-"));
  try {
    const consumer = path.join(workspace, "consumer");
    const home = path.join(workspace, "home");
    mkdirSync(consumer);
    mkdirSync(home);
    const env = {
      PATH: process.env.PATH,
      HOME: home,
      npm_config_cache: path.join(workspace, "cache"),
      npm_config_userconfig: path.join(home, ".npmrc"),
      npm_config_globalconfig: path.join(home, "global-npmrc"),
      npm_config_offline: "true",
      npm_config_audit: "false",
      npm_config_fund: "false",
      npm_config_update_notifier: "false",
    };
    const npm = (args, cwd) => execFileSync("npm", args, {
      cwd, env, encoding: "utf8", timeout: 60_000,
    });
    const [packed] = JSON.parse(npm([
      "pack", "--ignore-scripts", "--json", "--pack-destination", workspace,
    ], root));
    writeFileSync(path.join(consumer, "package.json"),
      JSON.stringify({ name: "isolated-consumer", version: "1.0.0", private: true }));
    npm(["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund",
      "--no-package-lock", path.join(workspace, packed.filename)], consumer);
    const installed = path.join(consumer, "node_modules", "ui-foundations");
    const manifest = JSON.parse(readFileSync(path.join(installed, "package.json"), "utf8"));
    expect(Object.keys(manifest.dependencies ?? {})).toEqual([]);
    for (const [name, target] of Object.entries(manifest.exports)) {
      if (!name.includes("*")) {
        expect(existsSync(path.join(installed, target)), name).toBe(true);
      }
    }
    expect(packed.files.some(({ path: name }) =>
      /^(?:\.kiro\/|\.uif\/|docs\/agentic\/|AGENTS\.md$)/.test(name))).toBe(false);

    // Use only installed package bytes. No docs server, Figma, MCP or AI service.
    const origin = "http://uif-consumer.test";
    const external = [];
    const html = '<!doctype html><html><head><link rel="stylesheet" href="/' +
      manifest.exports["./core.css"].slice(2) + '"><link rel="stylesheet" href="/' +
      manifest.exports["./ui.css"].slice(2) +
      '"></head><body><uif-button>Continue</uif-button><script type="module" src="/' +
      manifest.exports["./elements"].slice(2) + '"></script></body></html>';
    const mime = { ".js": "text/javascript", ".css": "text/css",
      ".json": "application/json", ".svg": "image/svg+xml",
      ".woff2": "font/woff2", ".woff": "font/woff" };
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) {
        external.push(url.origin);
        await route.abort();
        return;
      }
      if (url.pathname === "/") {
        await route.fulfill({ contentType: "text/html", body: html });
        return;
      }
      const relative = decodeURIComponent(url.pathname).replace(/^\/+/, "");
      const file = path.resolve(installed, relative);
      if (!file.startsWith(installed + path.sep) || !existsSync(file)) {
        await route.fulfill({ status: 404, body: "Not found" });
        return;
      }
      await route.fulfill({
        contentType: mime[path.extname(file)] ?? "application/octet-stream",
        body: readFileSync(file),
      });
    });
    await page.goto(origin);
    const button = page.getByRole("button", { name: "Continue" });
    await expect(button).toBeVisible();
    await expect(button).toHaveClass(/\buif-button\b/);
    await expect(button).toBeEnabled();
    await button.click();
    expect(await page.evaluate(() => [...document.styleSheets].filter(
      (sheet) => sheet.href && sheet.cssRules.length > 0).length)).toBe(2);
    expect(external).toEqual([]);
    console.log("AI-off consumer verified:", packed.filename, packed.integrity);
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
});
