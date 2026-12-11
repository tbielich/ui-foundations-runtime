import { UIElement, define } from "./base.js";

/**
 * <uif-checkbox label="Accept terms" checked></uif-checkbox>
 * <uif-checkbox name="agree" aria-label="I agree"></uif-checkbox>
 *
 * Attributes:
 *   label      — visible label text
 *   checked    — boolean
 *   disabled   — boolean
 *   name       — form field name
 *   value      — form field value (default: "on")
 *   aria-label — accessible label when no visible label
 */
class UICheckbox extends UIElement {
  static get observedAttributes() {
    return ["label", "checked", "indeterminate", "disabled", "name", "value", "aria-label"];
  }

  render() {
    const label = this.getAttr("label");
    const checked = this.getBool("checked");
    const disabled = this.getBool("disabled");
    const name = this.getAttr("name");
    const value = this.getAttr("value", "on");
    const ariaLabel = this.getAttr("aria-label");

    if (!label && !ariaLabel) {
      this.warnDev("[ui-foundations] <uif-checkbox> should have a label or aria-label.");
    }

    const input = document.createElement("input");
    input.type = "checkbox";
    input.className = "uif-checkbox";
    input.defaultChecked = checked;
    input.checked = checked;
    input.indeterminate = this.getBool("indeterminate");
    input.disabled = disabled;
    if (name) input.name = name;
    if (value) input.value = value;
    if (!label && ariaLabel) input.setAttribute("aria-label", ariaLabel);

    if (!label) {
      this.replaceChildren(input);
      return;
    }
    const wrapper = document.createElement("label");
    wrapper.className = "uif-checkbox-field";
    if (disabled) wrapper.classList.add("is-disabled");
    const text = document.createElement("span");
    text.className = "uif-checkbox-field-text";
    text.textContent = label;
    wrapper.append(input, text);
    this.replaceChildren(wrapper);
  }
}

define("uif-checkbox", UICheckbox);
export { UICheckbox };
