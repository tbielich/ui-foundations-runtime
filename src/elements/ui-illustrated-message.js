import { UIElement, define } from "./base.js";

const PRESETS = {
  empty: {
    heading: "Nothing here yet",
    description: "Add content or create a new item to get started.",
    icon: "message-info",
  },
  error: {
    heading: "Something went wrong",
    description: "Try again or go back to the previous step.",
    icon: "message-alert",
  },
  "no-results": {
    heading: "No results found",
    description: "Try adjusting your filters or search terms.",
    icon: "search",
  },
};

const ACTION_VARIANTS = ["solid", "outline", "ghost"];

function resolvePreset(value) {
  return Object.hasOwn(PRESETS, value) ? value : "empty";
}

function resolveActionVariant(value) {
  return ACTION_VARIANTS.includes(value) ? value : "solid";
}

function sanitizeIconName(value, fallback) {
  return /^[a-z0-9-]+$/.test(value) ? value : fallback;
}

function sanitizeHref(value) {
  if (!value) return "";
  if (!/^(?:https?:|mailto:|tel:|\/|#)/.test(value)) return "#";
  try {
    const url = new URL(value, document.baseURI);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) ? value : "#";
  } catch {
    return "#";
  }
}

/**
 * <uif-illustrated-message preset="empty" action-label="Create item"></uif-illustrated-message>
 *
 * Attributes:
 *   preset            — "empty" (default), "error", "no-results"
 *   heading           — overrides the preset heading
 *   description       — overrides the preset description
 *   illustration-icon — overrides the preset icon name
 *   action-label      — renders a single action when present
 *   action-href       — renders the action as a link; otherwise a button
 *   action-variant    — "solid" (default), "outline", "ghost"
 *   size              — "md" (default) or "sm"; relative to the inherited container scale
 *
 * Slots (light DOM): [slot="illustration"] and [slot="action"] replace the
 * default icon and generated action respectively.
 */
class UIIllustratedMessage extends UIElement {
  static get observedAttributes() {
    return [
      "preset",
      "heading",
      "description",
      "action-label",
      "action-href",
      "action-variant",
      "illustration-icon",
      "size",
    ];
  }

  connectedCallback() {
    if (!this._slotNodes) {
      this._slotNodes = {
        illustration: this.querySelector('[slot="illustration"]')?? null,
        action: this.querySelector('[slot="action"]')?? null,
      };
    }
    super.connectedCallback();
  }

  render() {
    const preset = resolvePreset(this.getAttr("preset", "empty"));
    const defaults = PRESETS[preset];
    const heading = this.hasAttribute("heading") ? this.getAttr("heading") : defaults.heading;
    const description = this.hasAttribute("description") ? this.getAttr("description") : defaults.description;
    const actionLabel = this.getAttr("action-label");
    const actionHref = sanitizeHref(this.getAttr("action-href"));
    const actionVariant = resolveActionVariant(this.getAttr("action-variant", "solid"));
    const size = this.getAttr("size", "md");
    const illustrationIcon = sanitizeIconName(
      this.hasAttribute("illustration-icon") ? this.getAttr("illustration-icon") : defaults.icon,
      defaults.icon,
    );

    const root = document.createElement("div");
    root.className = "uif-illustrated-message";
    if (size === "sm") root.classList.add("sm");
    root.dataset.preset = preset;

    const illustration = document.createElement("div");
    illustration.className = "uif-illustrated-message-illustration";
    if (this._slotNodes.illustration) {
      illustration.append(this._slotNodes.illustration);
    } else {
      const icon = document.createElement("span");
      icon.className = "uif-icon";
      icon.style.setProperty("--uif-icon-src", `url('/assets/icons/${illustrationIcon}.svg')`);
      icon.setAttribute("aria-hidden", "true");
      illustration.append(icon);
    }
    const content = document.createElement("div");
    content.className = "uif-illustrated-message-content";
    if (heading) {
      const title = document.createElement("h2");
      title.className = "uif-illustrated-message-heading";
      title.textContent = heading;
      content.append(title);
    }
    if (description) {
      const paragraph = document.createElement("p");
      paragraph.className = "uif-illustrated-message-description";
      paragraph.textContent = description;
      content.append(paragraph);
    }
    root.append(illustration, content);

    let action = this._slotNodes.action;
    if (!action && actionLabel) {
      action = document.createElement(actionHref ? "a" : "button");
      action.className = "uif-button " + actionVariant;
      if (actionHref) action.setAttribute("href", actionHref);
      else action.type = "button";
      action.textContent = actionLabel;
    }
    if (action) {
      const actions = document.createElement("div");
      actions.className = "uif-illustrated-message-actions";
      actions.append(action);
      root.append(actions);
    }
    this.replaceChildren(root);
  }
}

define("uif-illustrated-message", UIIllustratedMessage);
export { UIIllustratedMessage };
