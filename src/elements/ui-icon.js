import { UIElement, define } from "./base.js";

/**
 * <uif-icon name="search" label="Search"></uif-icon>
 *
 * Attributes:
 *   name      — icon file name (without .svg)
 *   src       — custom icon URL (overrides name)
 *   label     — accessible label (makes it non-decorative)
 *   folder    — asset subfolder (default: "icons")
 *   decorative — force decorative (no label announced)
 */
class UIIcon extends UIElement {
  static get observedAttributes() {
    return ["name", "src", "label", "folder", "decorative"];
  }

  render() {
    const name = this.getAttr("name");
    const src = this.getAttr("src");
    const label = this.getAttr("label");
    const folder = this.getAttr("folder", "icons");
    const decorative = this.getBool("decorative") || !label;

    let iconUrl;
    try {
      if (src) {
        iconUrl = new URL(src, document.baseURI);
      } else if (/^[a-zA-Z0-9_-]+$/.test(name) && /^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+$/.test(folder)) {
        iconUrl = new URL(`../assets/${folder}/${name}.svg`, import.meta.url);
      }
    } catch {
      // Invalid resource URLs fail closed.
    }
    if (!iconUrl || !["http:", "https:"].includes(iconUrl.protocol)) {
      this.replaceChildren();
      return;
    }
    const icon = document.createElement("span");
    icon.className = ["uif-icon", this.getAttr("class")].filter(Boolean).join(" ");
    icon.style.setProperty("--uif-icon-src", `url("${iconUrl.href.replace(/"/g, "%22")}")`);
    if (decorative) {
      icon.setAttribute("aria-hidden", "true");
    } else {
      icon.setAttribute("role", "img");
      icon.setAttribute("aria-label", label);
    }
    this.replaceChildren(icon);
  }
}

define("uif-icon", UIIcon);
export { UIIcon };
