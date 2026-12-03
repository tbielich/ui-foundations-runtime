import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("composition components preserve literal text and authored children", async ({ page }) => {
  const modules = ["base", "ui-badge", "ui-label", "ui-accordion", "ui-tooltip", "ui-select", "ui-form"];
  for (const name of modules) {
    const body = await readFile(new URL("../../src/elements/" + name + ".js", import.meta.url), "utf8");
    await page.route("**/__safe-composition/" + name + ".js", route => route.fulfill({ contentType: "text/javascript", body }));
  }
  const scripts = modules.slice(1).map(name => '<script type="module" src="./' + name + '.js"></script>').join("");
  await page.route("**/__safe-composition/index.html", route => route.fulfill({ contentType: "text/html", body: "<!doctype html>" + scripts }));
  await page.goto("/__safe-composition/index.html");
  const literal = '<img src=x data-injected="yes">';
  const attribute = 'value" data-injected="yes';
  await page.evaluate(async ({ literal, attribute }) => {
    for (const kind of ["badge", "field-label", "accordion", "accordion-item", "tooltip", "select", "form", "form-group", "form-field", "form-helper", "form-actions"]) {
      await customElements.whenDefined("uif-" + kind);
    }
    const make = (kind, attrs = {}, text = "") => {
      const node = document.createElement("uif-" + kind);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      node.textContent = text;
      return node;
    };
    const badge = make("badge", { "start-icon": attribute }, literal);
    const label = make("field-label", { for: attribute, required: "" }, literal);
    const accordion = make("accordion");
    const item = make("accordion-item", { title: literal });
    const content = document.createElement("button");
    content.id = "accordion-content";
    item.append(content);
    accordion.append(item);
    const tooltip = make("tooltip", { text: literal, placement: attribute, "tooltip-id": "tip-old" });
    const trigger = document.createElement("button");
    trigger.id = "tooltip-content";
    tooltip.append(trigger);
    const select = make("select", { placeholder: literal, "aria-label": attribute });
    const option = document.createElement("option");
    option.value = "a";
    option.textContent = literal;
    select.append(option);
    const form = make("form");
    const group = make("form-group", { title: literal });
    const field = make("form-field");
    const helper = make("form-helper", {}, literal);
    const actions = make("form-actions", { align: attribute });
    const input = document.createElement("input");
    input.id = "form-content";
    field.append(input, helper);
    group.append(field);
    form.append(group, actions);
    document.body.append(badge, label, accordion, tooltip, select, form);
    window.compositionNodes = { content, trigger, option, input };
    item.setAttribute("open", "");
    tooltip.setAttribute("tooltip-id", "tip-new");
    select.setAttribute("value", "a");
    group.setAttribute("title", literal + " updated");
    form.setAttribute("borderless", "");
    label.removeAttribute("required");
    label.setAttribute("required", "");
  }, { literal, attribute });
  await expect(page.locator("uif-badge .uif-badge-text")).toHaveText(literal);
  await expect(page.locator("uif-badge .uif-icon")).toHaveCount(0);
  await expect(page.locator("uif-field-label label")).toHaveAttribute("for", attribute);
  await expect(page.locator("uif-field-label .uif-label-content-text")).toHaveText(literal);
  await expect(page.locator("uif-accordion-item summary")).toHaveText(literal);
  await expect(page.locator("uif-accordion-item details")).toHaveAttribute("open", "");
  await expect(page.locator("uif-tooltip .uif-tooltip")).toHaveText(literal);
  await expect(page.locator("uif-tooltip .uif-tooltip")).toHaveAttribute("data-placement", "top");
  await expect(page.locator("#tooltip-content")).toHaveAttribute("aria-describedby", "tip-new");
  await expect(page.locator("uif-select select")).toHaveValue("a");
  await expect(page.locator("uif-select option").first()).toHaveText(literal);
  await expect(page.locator("uif-form-group legend")).toHaveText(literal + " updated");
  await expect(page.locator("uif-form-helper p")).toHaveText(literal);
  await expect(page.locator("uif-form form")).toHaveCount(1);
  await expect(page.locator("uif-form-actions > div")).toHaveAttribute("data-align", attribute);
  await expect(page.locator("img, [data-injected]")).toHaveCount(0);
  expect(await page.evaluate(() => {
    const { content, trigger, option, input } = window.compositionNodes;
    return content === document.querySelector("#accordion-content")
      && trigger === document.querySelector("#tooltip-content")
      && option === document.querySelector('uif-select option[value="a"]')
      && input === document.querySelector("#form-content");
  })).toBe(true);
});
