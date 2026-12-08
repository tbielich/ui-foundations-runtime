import { UIElement, define } from "./base.js";

/**
 * <uif-accordion>
 *   <uif-accordion-item title="Section 1" open>Content</uif-accordion-item>
 *   <uif-accordion-item title="Section 2">Content</uif-accordion-item>
 * </uif-accordion>
 */
class UIAccordion extends UIElement {
  render() {
    const root = document.createElement("div");
    root.className = "uif-accordion";
    root.append(...Array.from(this.childNodes));
    this.replaceChildren(root);
  }
}

define("uif-accordion", UIAccordion);
export { UIAccordion };

/**
 * <uif-accordion-item title="Question?" open disabled>Answer.</uif-accordion-item>
 *
 * Attributes:
 *   title    — summary/trigger text
 *   open     — boolean, whether expanded
 *   disabled — boolean
 */
class UIAccordionItem extends UIElement {
  static get observedAttributes() {
    return ["title", "open", "disabled"];
  }

  render() {
    const title = this.getAttr("title");
    const open = this.getBool("open");
    const disabled = this.getBool("disabled");
    if (!this._details) {
      this._details = document.createElement("details");
      this._summary = document.createElement("summary");
      this._summary.addEventListener("click", (event) => {
        if (this.getBool("disabled")) event.preventDefault();
      });
      this._content = document.createElement("div");
      this._content.className = "uif-accordion-item-content";
      this._content.append(...Array.from(this.childNodes));
      this._details.append(this._summary, this._content);
      this.replaceChildren(this._details);
    }
    this._details.className = "uif-accordion-item";
    this._details.classList.toggle("is-disabled", disabled);
    if (disabled) {
      this._summary.setAttribute("aria-disabled", "true");
      this._summary.tabIndex = -1;
    } else {
      this._summary.removeAttribute("aria-disabled");
      this._summary.removeAttribute("tabindex");
    }
    this._details.open = open;
    this._summary.textContent = title;
  }
}

define("uif-accordion-item", UIAccordionItem);
export { UIAccordionItem };
