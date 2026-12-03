import { UIElement, define } from "./base.js";

/**
 * <uif-divider></uif-divider>
 * <uif-divider orientation="vertical" variant="subtle"></uif-divider>
 *
 * Attributes:
 *   orientation — "horizontal" (default), "vertical"
 *   variant     — "", "subtle"
 */
class UIDivider extends UIElement {
  static get observedAttributes() {
    return ["orientation", "variant"];
  }

  render() {
    const orientation = this.getAttr("orientation", "horizontal");
    const variant = this.getAttr("variant");

    const divider = document.createElement("hr");
    divider.className = "uif-divider";
    if (variant === "subtle") divider.classList.add("subtle");
    if (orientation === "vertical") {
      divider.setAttribute("aria-orientation", "vertical");
    }
    this.replaceChildren(divider);
  }
}

define("uif-divider", UIDivider);
export { UIDivider };
