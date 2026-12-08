import { UIElement, define } from "./base.js";

/**
 * <uif-link href="/about" start-icon="arrow">About us</uif-link>
 *
 * Attributes:
 *   href       — link destination
 *   start-icon — icon name for leading position
 *   end-icon   — icon name for trailing position
 *   disabled   — boolean
 */
class UILink extends UIElement {
  static get observedAttributes() {
    return ["href", "start-icon", "end-icon", "disabled"];
  }

  render() {
    const href = this.getAttr("href", "#");
    const startIcon = this.getAttr("start-icon");
    const endIcon = this.getAttr("end-icon");
    const disabled = this.getBool("disabled");
    const text = this.textContent.trim();

    const link = document.createElement("a");
    link.className = "uif-link";
    let safeHref = false;
    try {
      safeHref = ["http:", "https:", "mailto:", "tel:"].includes(new URL(href, document.baseURI).protocol);
    } catch {
      // Invalid URLs do not produce an active link.
    }
    if (!disabled && safeHref) {
      link.setAttribute("href", href);
    } else {
      link.classList.add("is-disabled");
      link.setAttribute("aria-disabled", "true");
      link.tabIndex = -1;
    }
    const appendIcon = (name, slot) => {
      if (!/^[a-zA-Z0-9_-]+$/.test(name)) return false;
      const icon = document.createElement("span");
      icon.className = "uif-icon";
      icon.dataset.slot = slot;
      icon.style.setProperty("--uif-icon-src", `url('/assets/icons/${name}.svg')`);
      icon.setAttribute("aria-hidden", "true");
      link.append(icon);
      return true;
    };
    if (appendIcon(startIcon, "start")) link.append(" ");
    link.append(text);
    if (/^[a-zA-Z0-9_-]+$/.test(endIcon)) {
      link.append(" ");
      appendIcon(endIcon, "end");
    }
    this.replaceChildren(link);
  }
}

define("uif-link", UILink);
export { UILink };
