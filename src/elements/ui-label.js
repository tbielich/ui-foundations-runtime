import { UIElement, define } from "./base.js";

/**
 * <uif-field-label for="email" required start-icon="mail">Email address</uif-field-label>
 *
 * Attributes:
 *   for        — associated input ID (htmlFor)
 *   required   — shows required indicator
 *   start-icon — icon name for leading position
 */
class UIFieldLabel extends UIElement {
  static get observedAttributes() {
    return ["for", "required", "start-icon"];
  }

  render() {
    const htmlFor = this.getAttr("for");
    const required = this.getBool("required");
    const startIcon = this.getAttr("start-icon");
    const text = this._labelText?.textContent ?? this.textContent.trim();
    const label = document.createElement("label");
    label.className = "uif-field-label";
    if (htmlFor) label.htmlFor = htmlFor;
    const content = document.createElement("span");
    content.className = "uif-label-content";
    if (/^[a-zA-Z0-9_-]+$/.test(startIcon)) {
      const icon = document.createElement("span");
      icon.className = "uif-icon";
      icon.dataset.slot = "start";
      icon.style.setProperty("--uif-icon-src", `url('/assets/icons/${startIcon}.svg')`);
      icon.setAttribute("aria-hidden", "true");
      content.append(icon);
    }
    this._labelText = document.createElement("span");
    this._labelText.className = "uif-label-content-text";
    this._labelText.textContent = text;
    content.append(this._labelText);
    label.append(content);
    if (required) {
      const marker = document.createElement("span");
      marker.className = "uif-field-label-required";
      marker.setAttribute("aria-hidden", "true");
      marker.textContent = "*";
      const hint = document.createElement("span");
      hint.className = "uif-field-label-required-text";
      hint.textContent = " (required)";
      label.append(marker, hint);
    }
    this.replaceChildren(label);
  }
}

define("uif-field-label", UIFieldLabel);
export { UIFieldLabel };
