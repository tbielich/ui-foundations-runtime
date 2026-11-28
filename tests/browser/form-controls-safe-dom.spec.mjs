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
