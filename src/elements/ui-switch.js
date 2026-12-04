import { UIElement, define } from "./base.js";

/**
 * <uif-switch label="Notifications" checked></uif-switch>
 *
 * Attributes:
 *   label      — visible label text
 *   checked    — boolean
 *   disabled   — boolean
 *   name       — form field name
 *   value      — form field value (default: "on")
 *   aria-label — accessible label when no visible label
 */
class UISwitch extends UIElement {
  static get observedAttributes() {
    return ["label", "checked", "disabled", "name", "value", "aria-label"];
  }

  render() {
    const label = this.getAttr("label");
    const checked = this.getBool("checked");
    const disabled = this.getBool("disabled");
    const name = this.getAttr("name");
    const value = this.getAttr("value", "on");
    const ariaLabel = this.getAttr("aria-label");

    if (!label && !ariaLabel) {
      this.warnDev("[ui-foundations] <uif-switch> should have a label or aria-label.");
    }

    const input = document.createElement("input");
    input.type = "checkbox";
    input.className = "uif-switch";
    input.setAttribute("role", "switch");
    input.defaultChecked = checked;
    input.checked = checked;
    input.disabled = disabled;
    if (name) input.name = name;
    if (value) input.value = value;
    if (!label && ariaLabel) input.setAttribute("aria-label", ariaLabel);

    if (!label) {
      this.replaceChildren(input);
      return;
    }
    const wrapper = document.createElement("label");
    wrapper.className = "uif-switch-field";
    if (disabled) wrapper.classList.add("is-disabled");
    const text = document.createElement("span");
    text.className = "uif-switch-field-text";
    text.textContent = label;
    wrapper.append(input, text);
    this.replaceChildren(wrapper);
  }
}

define("uif-switch", UISwitch);
export { UISwitch };
