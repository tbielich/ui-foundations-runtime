import { UIElement, define } from "./base.js";

/**
 * <uif-form borderless>
 *   <uif-form-group title="Personal">...</uif-form-group>
 *   <uif-form-actions>...</uif-form-actions>
 * </uif-form>
 */
class UIForm extends UIElement {
  static get observedAttributes() {
    return ["borderless"];
  }

  render() {
    const borderless = this.getBool("borderless");
    if (!this._form) {
      this._form = document.createElement("form");
      this._form.noValidate = true;
      this._form.append(...Array.from(this.childNodes));
      this.replaceChildren(this._form);
    }
    this._form.className = "uif-form";
    this._form.classList.toggle("borderless", borderless);
  }
}

define("uif-form", UIForm);
export { UIForm };

/**
 * <uif-form-group title="Contact Info">...</uif-form-group>
 */
class UIFormGroup extends UIElement {
  static get observedAttributes() {
    return ["title"];
  }

  render() {
    const title = this.getAttr("title");
    if (!this._group) {
      this._group = document.createElement("fieldset");
      this._group.className = "uif-form-group";
      this._legend = document.createElement("legend");
      this._legend.className = "uif-form-group-title";
      this._group.append(...Array.from(this.childNodes));
      this.replaceChildren(this._group);
    }
    this._legend.textContent = title;
    if (title) this._group.prepend(this._legend);
    else this._legend.remove();
  }
}

define("uif-form-group", UIFormGroup);
export { UIFormGroup };

/**
 * <uif-form-field label-position="side" invalid>...</uif-form-field>
 */
class UIFormField extends UIElement {
  static get observedAttributes() {
    return ["label-position", "invalid"];
  }

  render() {
    const labelPosition = this.getAttr("label-position", "top");
    const invalid = this.getBool("invalid");
    if (!this._field) {
      this._field = document.createElement("div");
      this._field.append(...Array.from(this.childNodes));
      this.replaceChildren(this._field);
    }
    this._field.className = "uif-form-field";
    this._field.classList.toggle("is-invalid", invalid);
    if (labelPosition === "side") this._field.dataset.labelPosition = "side";
    else delete this._field.dataset.labelPosition;
  }
}

define("uif-form-field", UIFormField);
export { UIFormField };

/**
 * <uif-form-helper>Must be at least 8 characters</uif-form-helper>
 */
class UIFormHelper extends UIElement {
  render() {
    const text = this.textContent.trim();
    const helper = document.createElement("p");
    helper.className = "uif-form-field-helper";
    helper.textContent = text;
    this.replaceChildren(helper);
  }
}

define("uif-form-helper", UIFormHelper);
export { UIFormHelper };

/**
 * <uif-form-actions align="end">...</uif-form-actions>
 */
class UIFormActions extends UIElement {
  static get observedAttributes() {
    return ["align"];
  }

  render() {
    const align = this.getAttr("align", "end");
    if (!this._actions) {
      this._actions = document.createElement("div");
      this._actions.className = "uif-form-actions";
      this._actions.append(...Array.from(this.childNodes));
      this.replaceChildren(this._actions);
    }
    if (align !== "end") this._actions.dataset.align = align;
    else delete this._actions.dataset.align;
  }
}

define("uif-form-actions", UIFormActions);
export { UIFormActions };
