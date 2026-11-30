import { UIElement, define } from "./base.js";

/**
 * <uif-avatar src="/photo.jpg" alt="Jane Doe"></uif-avatar>
 * <uif-avatar initials="JD" size="lg"></uif-avatar>
 *
 * Attributes:
 *   src       — image URL
 *   alt       — alt text for image
 *   initials  — fallback initials when no image
 *   size      — "xs", "sm", "md" (default), "lg", "xl"
 */
class UIAvatar extends UIElement {
  static get observedAttributes() {
    return ["src", "alt", "initials", "size"];
  }

  render() {
    const src = this.getAttr("src");
    const alt = this.getAttr("alt");
    const initials = this.getAttr("initials");
    const size = this.getAttr("size", "md");

    const root = document.createElement("span");
    root.className = "uif-avatar";
    if (["xs", "sm", "lg", "xl"].includes(size)) root.classList.add(size);
    root.setAttribute("role", "img");
    root.setAttribute("aria-label", alt || initials);

    let safeSrc = false;
    if (src) {
      try {
        safeSrc = ["http:", "https:"].includes(new URL(src, document.baseURI).protocol);
      } catch {
        // Invalid image URLs use the initials fallback.
      }
    }
    if (safeSrc) {
      const image = document.createElement("img");
      image.alt = alt;
      image.setAttribute("src", src);
      root.append(image);
    } else {
      const fallback = document.createElement("span");
      fallback.className = "uif-avatar-initials";
      fallback.textContent = initials;
      root.append(fallback);
    }
    this.replaceChildren(root);
  }
}

define("uif-avatar", UIAvatar);
export { UIAvatar };
