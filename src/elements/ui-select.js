import { UIElement, define } from "./base.js";

/**
 * <uif-select placeholder="Choose..." aria-label="Country">
 *   <option value="de">Germany</option>
 *   <option value="at">Austria</option>
 * </uif-select>
 *
 * Attributes:
 *   placeholder — placeholder option text
 *   value       — selected value
 *   disabled    — boolean
 *   invalid     — boolean
 *   name        — form field name
 *   aria-label  — accessible label
 *
 * Children: <option> and <optgroup> elements (passed through)
 */
class UISelect extends UIElement {
  static get observedAttributes() {
    return ["placeholder", "value", "disabled", "invalid", "name", "aria-label", "aria-labelledby"];
  }

  render() {
    const placeholder = this.getAttr("placeholder");
    const value = this.getAttr("value");
    const disabled = this.getBool("disabled");
    const invalid = this.getBool("invalid");
    const name = this.getAttr("name");
    const ariaLabel = this.getAttr("aria-label");
    const ariaLabelledby = this.getAttr("aria-labelledby");

    if (!ariaLabel && !ariaLabelledby && !this.id) {
      this.warnDev("[ui-foundations] <uif-select> should have an id, aria-label, or aria-labelledby.");
    }

    const classes = ["uif-select"];
    if (!value && placeholder) classes.push("is-placeholder");
    if (invalid) classes.push("is-invalid");

    if (!this._select) {
      this._select = document.createElement("select");
      this._select.append(...Array.from(this.children).filter(child => ["OPTION", "OPTGROUP"].includes(child.tagName)));
      this.replaceChildren(this._select);
    }
    const select = this._select;
    select.className = classes.join(" ");
    select.disabled = disabled;
    for (const [key, val] of [["name", name], ["aria-invalid", invalid ? "true" : ""], ["aria-label", ariaLabel], ["aria-labelledby", ariaLabelledby], ["id", this.id]]) {
      if (val) select.setAttribute(key, val);
      else select.removeAttribute(key);
    }
    if (this._placeholder) this._placeholder.remove();
    if (placeholder) {
      this._placeholder = document.createElement("option");
      this._placeholder.value = "";
      this._placeholder.disabled = true;
      this._placeholder.textContent = placeholder;
      select.prepend(this._placeholder);
    }
    if (this.hasAttribute("value") || placeholder) select.value = value;
  }
}

define("uif-select", UISelect);
export { UISelect };
