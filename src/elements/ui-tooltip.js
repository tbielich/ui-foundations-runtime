import { UIElement, define } from "./base.js";

const parseDelay = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

let tooltipIdSequence = 0;

/**
 * <uif-tooltip text="Helpful info" placement="top">
 *   <button>Hover me</button>
 * </uif-tooltip>
 *
 * Attributes:
 *   text       — tooltip content
 *   placement   — "top" (default), "bottom", "left", "right"
 *   tooltip-id  — optional explicit ID for the rendered tooltip
 *   show-delay  — delay before showing in milliseconds (default: 300)
 *   hide-delay  — delay before hiding in milliseconds (default: 0)
 */
class UITooltip extends UIElement {
  static get observedAttributes() {
    return ["text", "placement", "tooltip-id", "show-delay", "hide-delay"];
  }

  constructor() {
    super();
    this._tooltipId = `uif-tooltip-${++tooltipIdSequence}`;
  }

  render() {
    const text = this.getAttr("text");
    const requested = this.getAttr("placement", "top");
    const placement = ["top", "bottom", "left", "right"].includes(requested) ? requested : "top";
    const showDelay = parseDelay(this.getAttr("show-delay", "300"), 300);
    const hideDelay = parseDelay(this.getAttr("hide-delay", "0"), 0);
    const tooltipId = this.getAttr("tooltip-id").trim() || this._tooltipId;

    if (!this._wrapper) {
      this._wrapper = document.createElement("span");
      this._wrapper.className = "uif-tooltip-trigger";
      this._tooltip = document.createElement("span");
      this._tooltip.className = "uif-tooltip";
      this._tooltip.setAttribute("role", "tooltip");
      this._wrapper.append(...Array.from(this.childNodes), this._tooltip);
      this.replaceChildren(this._wrapper);
    }
    const oldId = this._tooltip.id;
    this._wrapper.style.setProperty("--uif-tooltip-show-delay", showDelay + "ms");
    this._wrapper.style.setProperty("--uif-tooltip-hide-delay", hideDelay + "ms");
    this._tooltip.dataset.placement = placement;
    this._tooltip.textContent = text;
    this._tooltip.id = tooltipId;
    const trigger = Array.from(this._wrapper.children).find(child => child !== this._tooltip);
    if (!trigger) return;
    const describedBy = new Set((trigger.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean));
    if (oldId) describedBy.delete(oldId);
    describedBy.add(tooltipId);
    trigger.setAttribute("aria-describedby", Array.from(describedBy).join(" "));
  }
}

define("uif-tooltip", UITooltip);
export { UITooltip };
