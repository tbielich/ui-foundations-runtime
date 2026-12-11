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
  + readFileSync("src/ui/patterns/button.css", "utf8");
const inputCss = readFileSync("src/ui/patterns/input.css", "utf8");
const containerCss = ["dialog", "form"].map(name =>
  readFileSync(`src/ui/patterns/${name}.css`, "utf8")).join("\n");
const patternCss = ["accordion", "calendar", "checkbox", "link", "radio", "select", "switch", "table", "tabs", "textarea"]
  .map(name => readFileSync(`src/ui/patterns/${name}.css`, "utf8")).join("\n");

function luminance(rgb) {
  return rgb.slice(0, 3).map(n => n / 255).reduce((sum, n, index) =>
    sum + [0.2126, 0.7152, 0.0722][index] *
      (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4), 0);
}

async function sampleRing(page, control, side = "top") {
  const box = await control.boundingBox();
  const clip = side === "right" ? {
    x: Math.round(box.x + box.width), y: Math.floor(box.y + box.height / 2), width: 5, height: 1,
  } : {
    x: Math.floor(box.x + box.width / 2),
    y: Math.round(box.y) - (side === "inset" ? 0 : 5),
    width: 1, height: 5,
  };
  const bytes = await page.screenshot({ scale: "css", clip });
  const pixels = await page.evaluate(async (base64) => {
    const image = new Image();
    image.src = "data:image/png;base64," + base64;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    return Array.from({ length: 5 }, (_, i) => [...data.slice(i * 4, i * 4 + 4)]);
  }, bytes.toString("base64"));
  return side === "top" ? pixels : pixels.reverse();
}

function contrast(first, second) {
  const a = luminance(first), b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

for (const brand of ["a", "b", "c"]) {
  for (const mode of ["light", "dark"]) {
    test(`Keyboard focus ring: ${brand} / ${mode}, visible gap and contrast`, async ({ page }) => {
      await page.setContent(`<style>${css}${inputCss}
        body { margin: 0; background: var(--uif-semantic-color-surface-default); }
        main { display: grid; width: 260px; gap: 12px; padding: 8px; }
        .uif-button { justify-self: start; }
      </style><main>
        <button class="uif-button solid">Solid</button>
        <button class="uif-button outline">Outline</button>
        <button class="uif-button ghost">Ghost</button>
        <button class="uif-button is-focus-visible" disabled>Disabled</button>
        <label class="uif-input-field"><input class="uif-input" aria-label="Valid input"></label>
        <label class="uif-input-field is-active"><input class="uif-input" aria-label="Invalid input" aria-invalid="true"></label>
      </main>`);
      await page.evaluate(({ brand, mode }) => {
        document.documentElement.dataset.brand = brand;
        document.documentElement.dataset.mode = mode;
      }, { brand, mode });
      await page.mouse.move(600, 500);

      const buttons = ["Solid", "Outline", "Ghost"].map(name => page.getByRole("button", { name }));
      const valid = page.getByRole("textbox", { name: "Valid input", exact: true });
      const invalid = page.getByRole("textbox", { name: "Invalid input", exact: true });
      const targets = [
        ...buttons.map(button => ({ target: button, owner: button })),
        { target: valid, owner: valid.locator("..") },
        { target: invalid, owner: invalid.locator("..") },
      ];
      const measurements = [];
      for (const { target, owner } of targets) {
        const unfocused = await sampleRing(page, owner);
        await page.keyboard.press("Tab");
        await expect(target).toBeFocused();
        await expect(owner).toHaveCSS("outline-width", "2px");
        await expect(owner).toHaveCSS("outline-offset", "2px");
        const [outside, ringOuter, ringInner, gapOuter, gapInner] = await sampleRing(page, owner);
        expect([outside, gapOuter, gapInner]).toEqual([unfocused[0], unfocused[0], unfocused[0]]);
        expect(ringOuter).toEqual(ringInner);
        const ratio = contrast(outside, ringInner);
        expect(ratio).toBeGreaterThanOrEqual(3);
        measurements.push(ratio);
      }
      await expect(page.getByRole("button", { name: "Disabled" })).toHaveCSS("outline-style", "none");
      const border = await invalid.locator("..").evaluate(element => {
        const probe = document.createElement("span");
        probe.style.color = "var(--uif-input-border-color-invalid)";
        element.append(probe);
        const expected = getComputedStyle(probe).color;
        probe.remove();
        return { actual: getComputedStyle(element).borderTopColor, expected };
      });
      expect(border.actual).toBe(border.expected);
      test.info().annotations.push({ type: "rendered-focus-contrast", description: JSON.stringify({ brand, mode, ratios: measurements }) });
    });

    test(`Focus ring in a narrow dialog, form, and attached group: ${brand} / ${mode}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 420 });
      await page.setContent(`<style>${css}${inputCss}${containerCss}
        body { margin: 0; background: var(--color-fill-surface); }
      </style><dialog class="uif-dialog" aria-label="Settings">
        <form class="uif-form">
          <label class="uif-input-field"><input autofocus class="uif-input" aria-label="Name"></label>
          <div class="uif-button-group" data-attached="true">
            <button type="button" class="uif-button solid">Save</button>
            <button type="button" class="uif-button solid">Save all</button>
          </div>
        </form>
      </dialog>`);
      await page.evaluate(({ brand, mode }) => {
        document.documentElement.dataset.brand = brand;
        document.documentElement.dataset.mode = mode;
        document.querySelector("dialog").showModal();
      }, { brand, mode });
      const input = page.getByRole("textbox", { name: "Name" });
      await expect(input).toBeFocused();
      const [inputSurface, inputRing, , inputGap] = await sampleRing(page, input.locator(".."));
      expect(inputGap).toEqual(inputSurface);
      expect(contrast(inputRing, inputGap)).toBeGreaterThanOrEqual(3);

      const save = page.getByRole("button", { name: "Save", exact: true });
      await page.keyboard.press("Tab");
      await expect(save).toBeFocused();
      const [surface, ring, , gap] = await sampleRing(page, save);
      expect(gap).toEqual(surface);
      expect(contrast(ring, gap)).toBeGreaterThanOrEqual(3);
      const [, seamRingOuter, seamRingInner, seamGapOuter, seamGapInner] = await sampleRing(page, save, "right");
      expect([seamGapOuter, seamGapInner]).toEqual([gap, gap]);
      expect([seamRingOuter, seamRingInner]).toEqual([ring, ring]);
    });

    test(`Shared focus ring on remaining patterns: ${brand} / ${mode}`, async ({ page }) => {
      await page.setContent(`<style>${css}${patternCss}
        body { margin: 0; background: var(--color-fill-surface); }
        main { display: grid; width: 220px; gap: 12px; padding: 8px; }
        main > * { justify-self: start; }
        .uif-tab-list { width: 120px; }
      </style><main>
        <input type="checkbox" class="uif-checkbox" aria-label="Checkbox">
        <input type="radio" class="uif-radio" aria-label="Radio">
        <input type="checkbox" role="switch" class="uif-switch" aria-label="Switch">
        <select class="uif-select" aria-label="Invalid select" aria-invalid="true"><option>Option</option></select>
        <textarea class="uif-textarea" aria-label="Message"></textarea>
        <a class="uif-link" href="#destination">Link</a>
        <div class="uif-tab-list" role="tablist">
          <button class="uif-tab" role="tab">Settings</button>
          <button class="uif-tab" role="tab" tabindex="-1">More settings</button>
        </div>
        <div class="uif-accordion">
          <details class="uif-accordion-item"><summary>Details</summary></details>
        </div>
        <button class="uif-calendar-cell">12</button>
        <div class="uif-table-wrapper">
          <table class="uif-table" data-selection="single">
            <thead><tr><th tabindex="0" aria-sort="none">Sortable column</th></tr></thead>
            <tbody><tr tabindex="0"><td>Selectable row</td></tr></tbody>
          </table>
        </div>
      </main>`);
      await page.evaluate(({ brand, mode }) => {
        document.documentElement.dataset.brand = brand;
        document.documentElement.dataset.mode = mode;
      }, { brand, mode });
      await page.mouse.move(600, 500);
      expect(await page.getByRole("tablist").evaluate(list => list.scrollWidth > list.clientWidth)).toBe(true);

      const targets = [
        [page.getByRole("checkbox"), "top"],
        [page.getByRole("radio"), "top"],
        [page.getByRole("switch"), "top"],
        [page.getByRole("combobox"), "top"],
        [page.getByRole("textbox"), "top"],
        [page.getByRole("link"), "top"],
        [page.getByRole("tab", { name: "Settings", exact: true }), "inset"],
        [page.locator("summary"), "inset"],
        [page.getByRole("button", { name: "12" }), "top"],
        [page.getByRole("columnheader"), "inset"],
        [page.locator("tbody tr"), "inset"],
      ];
      for (const [target, side] of targets) {
        await page.keyboard.press("Tab");
        await expect(target).toBeFocused();
        await expect(target).toHaveCSS("outline-width", "2px");
        await expect(target).toHaveCSS("outline-offset", side === "inset" ? "-4px" : "2px");
        const [surface, ringOuter, ringInner, gapOuter, gapInner] = await sampleRing(page, target, side);
        // Fractional control positions can blend an edge pixel in Chromium.
        // Keep the solid ring sample subject to the full contrast requirement.
        const maxChannelDifference = (first, second) =>
          Math.max(...first.map((channel, index) => Math.abs(channel - second[index])));
        expect(maxChannelDifference(ringOuter, ringInner)).toBeLessThanOrEqual(12);
        expect(maxChannelDifference(gapOuter, surface)).toBeLessThanOrEqual(12);
        expect(maxChannelDifference(gapInner, surface)).toBeLessThanOrEqual(12);
        expect(contrast(surface, ringInner)).toBeGreaterThanOrEqual(3);
      }
    });

    test(`Button contrast: ${brand} / ${mode}, all enabled variants and states`, async ({ page }) => {
      await page.setContent(`<style>${css}
        body { background: var(--uif-semantic-color-surface-default); }
        button { font: 16px sans-serif; margin: 8px; }
      </style><body data-brand="${brand}" data-mode="${mode}"></body>`);
      // Root-scoped Scheme aliases must resolve in the selected context.
      await page.evaluate(({ brand, mode }) => {
        document.documentElement.dataset.brand = brand;
        document.documentElement.dataset.mode = mode;
      }, { brand, mode });
      const rows = await page.evaluate(() => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        const luminance = rgb => rgb.slice(0, 3).map(n => n / 255)
          .reduce((sum, n, i) => sum + [0.2126, 0.7152, 0.0722][i]
            * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4), 0);
        const rows = [];
        for (const variant of ["solid", "outline", "ghost"]) {
          for (const [state, stateClass] of Object.entries({ Default: "", Hover: "is-hover", Active: "is-active", Focus: "is-focus-visible" })) {
            const button = document.createElement("button");
            button.className = `uif-button ${variant} ${stateClass}`;
            button.textContent = "Action";
            document.body.append(button);
            const style = getComputedStyle(button);
            ctx.clearRect(0, 0, 1, 1);
            for (const color of [getComputedStyle(document.body).backgroundColor, style.backgroundColor]) {
              ctx.fillStyle = color;
              ctx.fillRect(0, 0, 1, 1);
            }
            if (style.backgroundImage !== "none") {
              const colors = style.backgroundImage.match(/rgba?\([^)]*\)/g);
              if (!colors?.length || new Set(colors).size !== 1) throw new Error("Unexpected overlay: " + style.backgroundImage);
              ctx.fillStyle = colors[0];
              ctx.fillRect(0, 0, 1, 1);
            }
            const surface = [...ctx.getImageData(0, 0, 1, 1).data];
            ctx.fillStyle = style.color;
            ctx.fillRect(0, 0, 1, 1);
            const content = [...ctx.getImageData(0, 0, 1, 1).data];
            const a = luminance(surface), b = luminance(content);
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
            ctx.fillRect(0, 0, 1, 1);
            const surrounding = [...ctx.getImageData(0, 0, 1, 1).data];
            ctx.fillStyle = style.borderTopColor;
            ctx.fillRect(0, 0, 1, 1);
            const border = [...ctx.getImageData(0, 0, 1, 1).data];
            const c = luminance(surrounding), d = luminance(border);
            rows.push({ variant, state, color: style.color, background: style.backgroundColor,
              border: style.borderTopColor, borderWidth: style.borderTopWidth, borderStyle: style.borderTopStyle,
              borderRatio: (Math.max(c, d) + 0.05) / (Math.min(c, d) + 0.05),
              overlay: style.backgroundImage, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) });
            button.remove();
          }
        }
        return rows;
      });
      expect(rows).toHaveLength(12);
      if (brand === "a") {
        const solid = rows.find(row => row.variant === "solid" && row.state === "Default");
        expect(solid.background).toBe(mode === "dark" ? "rgb(255, 255, 255)" : "rgb(0, 0, 0)");
        expect(solid.color).toBe(mode === "dark" ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)");
      }
      for (const ghost of rows.filter(row => row.variant === "ghost")) {
        const outline = rows.find(row => row.variant === "outline" && row.state === ghost.state);
        expect(ghost.color).toBe(outline.color);
      }
      test.info().annotations.push({ type: "contrast-evidence", description: JSON.stringify({ brand, mode, rows }) });
      for (const row of rows) {
        expect(row.ratio, JSON.stringify(row)).toBeGreaterThanOrEqual(4.5);
        if (row.variant === "solid") {
          expect(row.border, JSON.stringify(row)).toBe(row.background);
        }
        if (row.variant === "outline") {
          expect(parseFloat(row.borderWidth), JSON.stringify(row)).toBeGreaterThan(0);
          expect(row.borderStyle).toBe("solid");
          expect(row.color, JSON.stringify(row)).toBe(row.border);
          expect(row.borderRatio, JSON.stringify(row)).toBeGreaterThanOrEqual(3);
          if (mode === "dark") {
            const expectedBorder = { a: "rgb(255, 255, 255)", b: "rgb(196, 143, 255)", c: "rgb(148, 176, 250)" };
            expect(row.border).toBe(expectedBorder[brand]);
          }
        }
      }
    });
  }
}
