import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("form controls preserve untrusted text and attributes as data", async ({ page }) => {
  const modules = ["base", "ui-checkbox", "ui-radio", "ui-switch", "ui-textarea"];
  for (const name of modules) {
    const body = await readFile(new URL("../../src/elements/" + name + ".js", import.meta.url), "utf8");
    await page.route("**/__safe-form/" + name + ".js", route => route.fulfill({ contentType: "text/javascript", body }));
  }
  const scripts = modules.slice(1).map(name => '<script type="module" src="./' + name + '.js"></script>').join("");
  await page.route("**/__safe-form/index.html", route => route.fulfill({ contentType: "text/html", body: "<!doctype html>" + scripts }));
  await page.goto("/__safe-form/index.html");
  const literal = '<img src=x data-injected="yes">';
  const attribute = 'value" data-injected="yes';
  for (const kind of ["checkbox", "radio", "switch", "textarea"]) {
    await page.evaluate(async ({ kind, literal, attribute }) => {
      await customElements.whenDefined("uif-" + kind);
      const host = document.createElement("uif-" + kind);
      host.setAttribute("label", literal);
      host.setAttribute("name", attribute);
      host.setAttribute("aria-label", attribute);
      host.setAttribute("value", kind === "textarea" ? "</textarea>" + literal : attribute);
      host.setAttribute("placeholder", attribute);
      document.body.append(host);
    }, { kind, literal, attribute });
    const host = page.locator("uif-" + kind);
    const control = host.locator(kind === "textarea" ? "textarea" : "input");
    await expect(control).toHaveAttribute("name", attribute);
    if (kind === "textarea") {
      await expect(control).toHaveValue("</textarea>" + literal);
      await expect(control).toHaveAttribute("placeholder", attribute);
    } else {
      await expect(host.locator("label span")).toHaveText(literal);
      await expect(control).toHaveValue(attribute);
      await host.evaluate(el => el.setAttribute("checked", ""));
      await expect(control).toBeChecked();
    }
    await host.evaluate(el => el.setAttribute("disabled", ""));
    await expect(control).toBeDisabled();
  }
  await expect(page.locator("img, [data-injected]")).toHaveCount(0);
});

test("custom elements preserve validation, mixed selection and disabled interaction", async ({ page }) => {
  const modules = ["base", "ui-input", "ui-checkbox", "ui-accordion", "ui-link"];
  for (const name of modules) {
    const body = await readFile(new URL("../../src/elements/" + name + ".js", import.meta.url), "utf8");
    await page.route("**/__pattern-contract/" + name + ".js", route => route.fulfill({ contentType: "text/javascript", body }));
  }
  const imports = modules.slice(1).map(name => `import "./${name}.js";`).join("\n");
  await page.route("**/__pattern-contract/index.html", route => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html>
      <button id="before">Before</button>
      <uif-accordion-item title="Disabled section" disabled>Contents</uif-accordion-item>
      <uif-input type="email" aria-label="Email" required invalid aria-describedby="hint"
        aria-errormessage="error" autocomplete="email" inputmode="email"></uif-input>
      <p id="hint">Work address</p><p id="error">Enter an email address</p>
      <uif-checkbox label="Select all" indeterminate></uif-checkbox>
      <uif-link href="/help" start-icon="plus" end-icon="arrow">Help</uif-link>
      <script type="module">${imports}</script>`,
  }));
  await page.goto("/__pattern-contract/index.html");

  const input = page.getByRole("textbox", { name: "Email" });
  await expect(input).toHaveAttribute("required", "");
  for (const [name, value] of Object.entries({
    "aria-invalid": "true", "aria-describedby": "hint", "aria-errormessage": "error",
    autocomplete: "email", inputmode: "email",
  })) await expect(input).toHaveAttribute(name, value);
  await input.fill("typed@example.com");
  await page.locator("uif-input").evaluate(element => element.removeAttribute("invalid"));
  await expect(input).not.toHaveAttribute("aria-invalid");
  await expect(input).toHaveValue("typed@example.com");
  await expect(input).toBeFocused();

  const checkbox = page.getByRole("checkbox", { name: "Select all" });
  await expect(checkbox).toHaveJSProperty("indeterminate", true);
  await checkbox.click();
  await expect(checkbox).toHaveJSProperty("indeterminate", false);

  const summary = page.locator("summary");
  await expect(summary).toHaveAttribute("aria-disabled", "true");
  await page.locator("#before").focus();
  await page.keyboard.press("Tab");
  await expect(input).toBeFocused();
  await summary.evaluate(element => element.click());
  await expect(page.locator("details")).toHaveJSProperty("open", false);
  await page.locator("uif-accordion-item").evaluate(element => element.removeAttribute("disabled"));
  await summary.focus();
  await summary.press("Enter");
  await expect(page.locator("details")).toHaveJSProperty("open", true);

  const link = page.getByRole("link", { name: "Help" });
  await expect(link.locator('[data-slot="start"]')).toHaveCount(1);
  await expect(link.locator('[data-slot="end"]')).toHaveCount(1);
});
