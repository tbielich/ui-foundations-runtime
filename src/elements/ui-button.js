import { UIElement, define } from "./base.js";

/**
 * <uif-button variant="solid" start-icon="search">Submit</uif-button>
 * <uif-button variant="outline" icon-only aria-label="Close" start-icon="cross"></uif-button>
 *
 * Attributes:
 *   variant    — "solid" (default), "outline", "ghost"
 *   type       — button type: "button" (default), "submit", "reset"
 *   disabled   — boolean
 *   icon-only  — boolean, renders as icon-only button
 *   start-icon — icon name for leading position
 *   end-icon   — icon name for trailing position
 *   aria-label — required for icon-only buttons
 */
class UIButton extends UIElement {
  static get observedAttributes() {
    return ["variant", "type", "disabled", "icon-only", "start-icon", "end-icon", "aria-label"];
  }

  render() {
    const variant = this.getAttr("variant", "solid");
    const type = this.getAttr("type", "button");
    const disabled = this.getBool("disabled");
    const iconOnly = this.getBool("icon-only");
    const startIcon = this.getAttr("start-icon");
    const endIcon = this.getAttr("end-icon");
    const ariaLabel = this.getAttr("aria-label");

    const resolvedVariant = variant === "outline" || variant === "ghost" ? variant : "solid";
    const classes = ["uif-button", resolvedVariant];
    if (iconOnly) classes.push("icon-only");

    const text = this.textContent.trim();
    const labelContentClasses = ["uif-label-content"];
    if (iconOnly) labelContentClasses.push("is-icon-only");

    const button = document.createElement("button");
    button.className = classes.join(" ");
    button.type = ["button", "submit", "reset"].includes(type.toLowerCase()) ? type.toLowerCase() : "button";
    button.disabled = disabled;
    if (ariaLabel) button.setAttribute("aria-label", ariaLabel);

    const content = document.createElement("span");
    content.className = labelContentClasses.join(" ");
    const appendIcon = (name, slot) => {
      if (!/^[a-zA-Z0-9_-]+$/.test(name)) return;
      const icon = document.createElement("span");
      icon.className = "uif-icon";
      icon.dataset.slot = slot;
      icon.style.setProperty("--uif-icon-src", `url('/assets/icons/${name}.svg')`);
      icon.setAttribute("aria-hidden", "true");
      content.append(icon);
    };

    appendIcon(startIcon, "start");
    if (!iconOnly && text) {
      const label = document.createElement("span");
      label.className = "uif-label-content-text";
      label.textContent = text;
      content.append(label);
    }
    if (!iconOnly) appendIcon(endIcon, "end");

    button.append(content);
    this.replaceChildren(button);
  }
}

define("uif-button", UIButton);
export { UIButton };

/**
 * <uif-button-group orientation="horizontal" attached>...</uif-button-group>
 */
class UIButtonGroup extends UIElement {
  static get observedAttributes() {
    return ["orientation", "attached", "justify", "aria-label"];
  }

  render() {
    const orientation = this.getAttr("orientation", "horizontal") === "vertical" ? "vertical" : "horizontal";
    const attached = this.getBool("attached");
    const justify = this.getAttr("justify", "start") === "stretch" ? "stretch" : "start";
    const ariaLabel = this.getAttr("aria-label");

    const group = document.createElement("div");
    group.setAttribute("role", "group");
    group.className = "uif-button-group";
    group.dataset.orientation = orientation;
    group.dataset.attached = String(attached);
    group.dataset.justify = justify;
    if (ariaLabel) group.setAttribute("aria-label", ariaLabel);

    // Move existing nodes without reparsing markup or recreating controls.
    const previous = this.firstElementChild;
    const children = previous === this._renderedGroup && previous
      ? Array.from(previous.childNodes)
      : Array.from(this.childNodes);
    group.append(...children);
    this.replaceChildren(group);
    this._renderedGroup = group;
  }
}

define("uif-button-group", UIButtonGroup);
export { UIButtonGroup };
