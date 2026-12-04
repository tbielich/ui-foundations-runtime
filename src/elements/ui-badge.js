import { UIElement, define } from "./base.js";

/**
 * <uif-badge variant="success" start-icon="checkmark">Active</uif-badge>
 * <uif-badge size="sm">New</uif-badge>
 *
 * Attributes:
 *   variant    — "default", "success", "danger", "warning", "info", "brand"
 *   size       — "md" (default), "sm"
 *   start-icon — icon name for leading position
 */
class UIBadge extends UIElement {
  static get observedAttributes() {
    return ["variant", "size", "start-icon"];
  }

  render() {
    const variant = this.getAttr("variant", "default");
    const size = this.getAttr("size", "md");
    const startIcon = this.getAttr("start-icon");
    const text = this.textContent.trim();

    const root = document.createElement("span");
    root.className = "uif-badge";
    if (["success", "danger", "warning", "info", "brand"].includes(variant)) root.classList.add(variant);
    if (size === "sm") root.classList.add("sm");
    if (/^[a-zA-Z0-9_-]+$/.test(startIcon)) {
      const icon = document.createElement("span");
      icon.className = "uif-icon";
      icon.style.setProperty("--uif-icon-src", `url('/assets/icons/${startIcon}.svg')`);
      icon.setAttribute("aria-hidden", "true");
      root.append(icon);
    }
    if (text) {
      const label = document.createElement("span");
      label.className = "uif-badge-text";
      label.textContent = text;
      root.append(label);
    }
    this.replaceChildren(root);
  }
}

define("uif-badge", UIBadge);
export { UIBadge };
