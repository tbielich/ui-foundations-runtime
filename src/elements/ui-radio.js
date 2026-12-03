import { UIElement, define } from "./base.js";

/**
 * <uif-radio label="Option A" name="choice" value="a"></uif-radio>
 *
 * Attributes:
 *   label      — visible label text
 *   checked    — boolean
 *   disabled   — boolean
 *   name       — radio group name
 *   value      — form field value
 *   aria-label — accessible label when no visible label
 */
class UIRadio extends UIElement {
  static get observedAttributes() {
    return ["label", "checked", "disabled", "name", "value", "aria-label"];
  }

  render() {
    const label = this.getAttr("label");
    const checked = this.getBool("checked");
    const disabled = this.getBool("disabled");
    const name = this.getAttr("name");
    const value = this.getAttr("value");
    const ariaLabel = this.getAttr("aria-label");

    if (!label && !ariaLabel) {
      this.warnDev("[ui-foundations] <uif-radio> should have a label or aria-label.");
    }

    const input = document.createElement("input");
    input.type = "radio";
    input.className = "uif-radio";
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
    wrapper.className = "uif-radio-field";
    if (disabled) wrapper.classList.add("is-disabled");
    const text = document.createElement("span");
    text.className = "uif-radio-field-text";
    text.textContent = label;
    wrapper.append(input, text);
    this.replaceChildren(wrapper);
  }
}

define("uif-radio", UIRadio);
export { UIRadio };
