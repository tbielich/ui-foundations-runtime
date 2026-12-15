import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

// Real CSS resolution and alpha composition in Chromium, across the repaired
// appearance contexts. This gate deliberately excludes disabled text.
const tokenFiles = [
  "core-primitives.tokens.css",
  "semantics-brands.tokens.brand-a.css",
  "semantics-brands.tokens.brand-b.css",
  "semantics-brands.tokens.brand-c.css",
  "appearance-modes.tokens.mode-light.css",
  "appearance-modes.tokens.mode-dark.css",
  "typography-fluid.tokens.css",
  "semantics-roles.tokens.css",
  "patterns-ui.tokens.css",
];
const css = tokenFiles.map(file => readFileSync(`dist/tokens/css/${file}`, "utf8")).join("\n")
  + ["input", "select", "textarea"].map(p => readFileSync(`src/ui/patterns/${p}.css`, "utf8")).join("\n");
const fixtures = {
  input: '<div class="uif-input-field"><input class="uif-input" placeholder="Example"></div>',
  select: '<select class="uif-select is-placeholder"><option value="">Example</option></select>',
  textarea: '<textarea class="uif-textarea" placeholder="Example"></textarea>',
};
for (const brand of ["a", "b", "c"]) {
  for (const mode of ["light", "dark"]) {
    for (const pattern of Object.keys(fixtures)) {
      test(`Placeholder contrast: ${pattern} / ${brand} / ${mode}`, async ({ page }) => {
        await page.setContent(`<style>${css} body { background: var(--uif-semantic-color-surface-default); }</style><body>${fixtures[pattern]}</body>`);
        const row = await page.evaluate(({brand, mode, pattern}) => {
          document.documentElement.dataset.brand = brand;
          document.documentElement.dataset.mode = mode;
          document.body.dataset.brand = brand;
          document.body.dataset.mode = mode;
          const element = document.querySelector(".uif-" + pattern);
          const surface = pattern === "input" ? element.parentElement : element;
          const style = getComputedStyle(element, pattern === "select" ? null : "::placeholder");
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 1;
          const ctx = canvas.getContext("2d", {willReadFrequently: true});
          const luminance = rgb => rgb.slice(0, 3).map(n => n / 255)
            .reduce((sum, n, i) => sum + [0.2126, 0.7152, 0.0722][i] * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4), 0);
          const background = getComputedStyle(surface).backgroundColor;
          for (const color of [getComputedStyle(document.body).backgroundColor, background]) {
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
          }
          const bg = luminance([...ctx.getImageData(0, 0, 1, 1).data]);
          ctx.fillStyle = style.color;
          ctx.globalAlpha = Number(style.opacity);
          ctx.fillRect(0, 0, 1, 1);
          const fg = luminance([...ctx.getImageData(0, 0, 1, 1).data]);
          return {pattern, brand, mode, color: style.color, background, opacity: style.opacity, ratio: (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05)};
        }, {brand, mode, pattern});
        test.info().annotations.push({type: "contrast-evidence", description: JSON.stringify(row)});
        expect(row.ratio, JSON.stringify(row)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
}
