(function initPlaygroundRenderers(global) {
  const shared = global.UIPlaygroundShared || {};
  const quoteAttr = shared.quoteAttr || ((value) => String(value || ""));
  const normalizeIconName =
    shared.normalizeIconName || ((rawValue) => String(rawValue || "").trim());
  const asBoolean = (value) =>
    value === true || value === "true" || value === 1 || value === "1";
  const withContainerScale = (result, props) => {
    const scale = ["small", "medium", "large"].includes(props.scale)
      ? props.scale
      : "medium";
    const container = document.createElement("div");
    container.style.display = "contents";
    container.dataset.scale = scale;
    container.append(result.element);
    const code = String(result.code)
      .split("\n")
      .map((line) => `  ${line}`)
      .join("\n");
    return {
      element: container,
      code: `<div data-scale="${scale}">\n${code}\n</div>`,
    };
  };

  const iconLabelFromName = (name) =>
    String(name || "")
      .replace(/[-_]+/g, " ")
      .trim();

  const iconSrcFromName = (name) => `/assets/icons/${name}.svg`;

  const createIconElement = ({ name, decorative = true, label, color }) => {
    const normalizedName = normalizeIconName(name);
    if (!normalizedName) return null;

    const element = document.createElement("span");
    element.className = "uif-icon";
    element.style.setProperty(
      "--uif-icon-src",
      `url("${iconSrcFromName(normalizedName)}")`,
    );
    element.style.color = color || "inherit";

    if (decorative) {
      element.setAttribute("aria-hidden", "true");
    } else {
      element.setAttribute("role", "img");
      element.setAttribute(
        "aria-label",
        label || iconLabelFromName(normalizedName),
      );
    }

    return element;
  };

  const iconCode = ({ name, decorative = true, label, color }) => {
    const normalizedName = normalizeIconName(name);
    if (!normalizedName) return "";

    const styleEntries = [
      `--uif-icon-src: url('/assets/icons/${quoteAttr(normalizedName)}.svg')`,
    ];
    if (color) {
      styleEntries.push(`color: ${color}`);
    }

    const attrs = [
      'class="uif-icon"',
      `style="${quoteAttr(styleEntries.join("; "))}"`,
    ];

    if (decorative) {
      attrs.push('aria-hidden="true"');
    } else {
      attrs.push('role="img"');
      attrs.push(
        `aria-label="${quoteAttr(label || iconLabelFromName(normalizedName))}"`,
      );
    }

    return `<span ${attrs.join(" ")}></span>`;
  };

  const createLabelIconSlot = (name, position) => {
    const icon = createIconElement({ name, decorative: true });
    if (!icon) return null;

    icon.setAttribute("data-slot", position);
    return icon;
  };

  const labelIconCode = (name, position) => {
    const iconMarkup = iconCode({ name, decorative: true });
    if (!iconMarkup) return "";
    return iconMarkup.replace(
      'class="uif-icon"',
      `class="uif-icon" data-slot="${position}"`,
    );
  };

  const renderVanillaButton = ({ props, children, meta }) => {
    const element = document.createElement("button");
    const variant = props.variant || "solid";
    const type = props.type || "button";
    const previewState = String(meta.state || "default");
    const startIcon = normalizeIconName(props.startIcon);
    const endIcon = normalizeIconName(props.endIcon);
    const iconOnly = Boolean(props.iconOnly);
    const rawLabel =
      typeof children === "undefined" ? "Button" : String(children || "");
    const hasText = rawLabel.trim().length > 0;
    const resolvedIconOnly = iconOnly || !hasText;
    const ariaLabel = String(props.ariaLabel || "").trim();
    const iconStart = resolvedIconOnly
      ? startIcon || endIcon || "none"
      : startIcon;
    const iconEnd = resolvedIconOnly ? "" : endIcon;
    const resolvedVariant =
      variant === "outline" || variant === "ghost" ? variant : "solid";
    const classes = ["uif-button", resolvedVariant];
    if (resolvedIconOnly) classes.push("icon-only");
    if (previewState === "hover") classes.push("is-hover");
    if (previewState === "active") classes.push("is-active");
    if (previewState === "focus") classes.push("is-focus-visible");
    if (props.className) classes.push(String(props.className));

    element.className = classes.join(" ");
    element.type = type;
    element.disabled = previewState === "disabled" || Boolean(props.disabled);
    if (resolvedIconOnly) {
      element.setAttribute("aria-label", ariaLabel || "Button");
    }

    const content = document.createElement("span");
    const contentClasses = ["uif-label-content"];
    if (resolvedIconOnly) contentClasses.push("is-icon-only");
    content.className = contentClasses.join(" ");

    const startSlot = createLabelIconSlot(iconStart, "start");
    if (startSlot) content.append(startSlot);

    if (!resolvedIconOnly && hasText) {
      const textNode = document.createElement("span");
      textNode.className = "uif-label-content-text";
      textNode.textContent = rawLabel;
      content.append(textNode);
    }

    const endSlot = createLabelIconSlot(iconEnd, "end");
    if (endSlot) content.append(endSlot);

    element.append(content);

    const attrs = [
      `class="${quoteAttr(element.className)}"`,
      `type="${quoteAttr(type)}"`,
    ];
    if (element.disabled) attrs.push("disabled");
    if (resolvedIconOnly) {
      attrs.push(`aria-label="${quoteAttr(ariaLabel || "Button")}"`);
    }

    const codeContent = [
      labelIconCode(iconStart, "start"),
      !resolvedIconOnly && hasText
        ? `<span class="uif-label-content-text">${quoteAttr(rawLabel)}</span>`
        : "",
      labelIconCode(iconEnd, "end"),
    ]
      .filter(Boolean)
      .join("");

    const codeContentClasses = ["uif-label-content"];
    if (resolvedIconOnly) codeContentClasses.push("is-icon-only");

    const code = `<button ${attrs.join(" ")}><span class="${quoteAttr(codeContentClasses.join(" "))}">${codeContent}</span></button>`;

    return { element, code };
  };

  const renderVanillaIcon = ({ props }) => {
    const name = normalizeIconName(props.name) || "search";
    const lineHeight = String(props.lineHeight || "24px");
    const color = String(props.color || "").trim();
    const resolvedColor =
      color && color.toLowerCase() !== "currentcolor" ? color : "";
    const decorative = Boolean(props.decorative);
    const label = String(props.label || "").trim();

    const host = document.createElement("span");
    host.style.lineHeight = lineHeight;
    const icon = createIconElement({
      name,
      decorative,
      label,
      color: resolvedColor,
    });
    if (icon) host.append(icon);

    const hostStyleEntries = [`line-height: ${lineHeight}`];
    const hostCode = `<span style="${quoteAttr(hostStyleEntries.join("; "))}">${iconCode({ name, decorative, label, color: resolvedColor })}</span>`;

    return { element: host, code: hostCode };
  };

  const renderVanillaLabel = ({ props, children, meta }) => {
    const mode = String(meta.mode || "content");
    const iconOnly = Boolean(props.iconOnly);
    const required = Boolean(props.required);
    const text =
      typeof children === "undefined" ? "Continue" : String(children || "");
    const startIcon = normalizeIconName(props.startIcon);
    const endIcon = normalizeIconName(props.endIcon);
    const iconStart = iconOnly ? startIcon || endIcon || "none" : startIcon;
    const iconEnd = iconOnly ? "" : endIcon;
    const lineHeight = String(props.lineHeight || "24px");
    const color = String(props.color || "").trim();
    const forId = String(props.forId || "field-id");

    const host = document.createElement(mode === "field" ? "label" : "span");
    if (mode === "field") {
      host.className = "uif-field-label";
      host.setAttribute("for", forId);
    }
    host.style.lineHeight = lineHeight;
    if (color) host.style.color = color;

    const labelContent = document.createElement("span");
    labelContent.className = "uif-label-content";

    const hasText = text.trim().length > 0;
    if (iconOnly || !hasText) {
      labelContent.classList.add("is-icon-only");
    }

    const startSlot = createLabelIconSlot(iconStart, "start");
    if (startSlot) labelContent.append(startSlot);

    if (!iconOnly && hasText) {
      const textElement = document.createElement("span");
      textElement.className = "uif-label-content-text";
      textElement.textContent = text;
      labelContent.append(textElement);
    }

    const endSlot = createLabelIconSlot(iconEnd, "end");
    if (endSlot) labelContent.append(endSlot);

    host.append(labelContent);

    if (mode === "field" && required) {
      const requiredMarker = document.createElement("span");
      requiredMarker.className = "uif-field-label-required";
      requiredMarker.setAttribute("aria-hidden", "true");
      requiredMarker.textContent = "*";
      host.append(requiredMarker);

      const requiredText = document.createElement("span");
      requiredText.className = "uif-field-label-required-text";
      requiredText.textContent = " (required)";
      host.append(requiredText);
    }

    const hostStyleEntries = [`line-height: ${lineHeight}`];
    if (color) hostStyleEntries.push(`color: ${color}`);

    const contentClasses = ["uif-label-content"];
    if (iconOnly || !hasText) contentClasses.push("is-icon-only");
    const contentMarkup = [
      labelIconCode(iconStart, "start"),
      !iconOnly && hasText
        ? `<span class="uif-label-content-text">${quoteAttr(text)}</span>`
        : "",
      labelIconCode(iconEnd, "end"),
    ]
      .filter(Boolean)
      .join("");

    if (mode === "field") {
      const requiredMarkup = required
        ? '<span class="uif-field-label-required" aria-hidden="true">*</span><span class="uif-field-label-required-text"> (required)</span>'
        : "";
      const code = `<label for="${quoteAttr(forId)}" class="uif-field-label" style="${quoteAttr(hostStyleEntries.join("; "))}"><span class="${quoteAttr(contentClasses.join(" "))}">${contentMarkup}</span>${requiredMarkup}</label>`;
      return { element: host, code };
    }

    const code = `<span style="${quoteAttr(hostStyleEntries.join("; "))}"><span class="${quoteAttr(contentClasses.join(" "))}">${contentMarkup}</span></span>`;
    return { element: host, code };
  };

  const renderVanillaInput = ({ props, meta }) => {
    const previewState = String(meta.state || "default");
    const type = String(props.type || "text");
    const placeholder = String(props.placeholder || "");
    const value = String(props.value || "");
    const isDisabled = previewState === "disabled" || Boolean(props.disabled);
    const isReadonly = previewState === "readonly";

    // Always render as the UIF Input field wrapper
    const wrapper = document.createElement("div");
    const wrapperClasses = ["uif-input-field"];
    if (previewState === "hover") wrapperClasses.push("is-hover");
    if (previewState === "active") wrapperClasses.push("is-active");
    if (previewState === "focus") wrapperClasses.push("is-focus-visible");
    if (isDisabled) wrapperClasses.push("is-disabled");
    if (previewState === "invalid") wrapperClasses.push("is-invalid");
    if (props.className) wrapperClasses.push(String(props.className));
    wrapper.className = wrapperClasses.join(" ");

    const input = document.createElement("input");
    input.className = "uif-input";
    input.type = type;
    input.placeholder = placeholder;
    input.value = value;
    input.disabled = isDisabled;
    input.readOnly = isReadonly;
    wrapper.appendChild(input);

    const control = document.createElement("span");
    control.className = "uif-input-field-control";

    let controlIcons = [];
    if (type === "number") {
      controlIcons = [
        { icon: "minus-circled", label: "Decrease value", focusable: true },
        { icon: "plus-circled", label: "Increase value", focusable: true },
      ];
    } else if (type === "password") {
      controlIcons = [
        { icon: "view", label: "Toggle password visibility", focusable: true },
      ];
    } else if (type === "date") {
      controlIcons = [
        { icon: "calendar", label: "Open date picker", focusable: true },
      ];
    } else if (
      type === "text" ||
      type === "email" ||
      type === "search" ||
      type === "url" ||
      type === "tel"
    ) {
      controlIcons = [{ icon: "cross-circled", label: "Clear input", focusable: false }];
    }

    controlIcons.forEach(({ icon, label, focusable }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", label);
      if (!focusable) btn.tabIndex = -1;
      if (isDisabled) btn.disabled = true;
      const iconEl = createIconElement({ name: icon, decorative: true });
      if (iconEl) btn.appendChild(iconEl);
      control.appendChild(btn);
    });
    wrapper.appendChild(control);

    // Generate code
    const inputAttrs = [`class="uif-input"`, `type="${quoteAttr(type)}"`];
    if (placeholder) inputAttrs.push(`placeholder="${quoteAttr(placeholder)}"`);
    if (value) inputAttrs.push(`value="${quoteAttr(value)}"`);
    if (isDisabled) inputAttrs.push("disabled");

    let controlCode = "";
    if (controlIcons.length) {
      controlCode = controlIcons
        .map(({ icon, label, focusable }) => {
          const attrs = [`type="button"`, `aria-label="${quoteAttr(label)}"`];
          if (!focusable) attrs.push(`tabindex="-1"`);
          return `<button ${attrs.join(" ")}>${iconCode({ name: icon, decorative: true })}</button>`;
        })
        .join("\n    ");
    }

    const code = `<div class="${quoteAttr(wrapper.className)}">
  <input ${inputAttrs.join(" ")} />
  <span class="uif-input-field-control">
    ${controlCode}
  </span>
</div>`;

    return { element: wrapper, code };
  };

  const renderVanillaCheckbox = ({ props, meta }) => {
    const previewState = String(meta.state || "default");
    const labelText = String(props.label || "Accept terms");
    const checked = asBoolean(props.checked);
    const indeterminate = previewState === "indeterminate";
    const disabled =
      previewState === "disabled" ||
      asBoolean(props.disabled);

    const wrapper = document.createElement("label");
    const wrapperClasses = ["uif-checkbox-field"];
    if (disabled) wrapperClasses.push("is-disabled");
    wrapper.className = wrapperClasses.join(" ");

    const input = document.createElement("input");
    const inputClasses = ["uif-checkbox"];
    if (checked) inputClasses.push("is-checked");
    if (indeterminate) inputClasses.push("is-indeterminate");
    if (previewState === "hover") inputClasses.push("is-hover");
    if (previewState === "active") inputClasses.push("is-active");
    if (previewState === "focus") inputClasses.push("is-focus-visible");
    if (disabled) inputClasses.push("is-disabled");

    input.className = inputClasses.join(" ");
    input.type = "checkbox";
    input.checked = checked;
    input.disabled = disabled;
    input.indeterminate = indeterminate;
    if (indeterminate) input.setAttribute("aria-checked", "mixed");

    const text = document.createElement("span");
    text.className = "uif-checkbox-field-text";
    text.textContent = labelText;

    wrapper.append(input, text);

    const attrs = [
      `class="${quoteAttr(input.className)}"`,
      'type="checkbox"',
    ];
    if (checked) attrs.push("checked");
    if (indeterminate) attrs.push('aria-checked="mixed"');
    if (disabled) attrs.push("disabled");

    const code = `<label class="${quoteAttr(wrapper.className)}"><input ${attrs.join(" ")} /><span class="uif-checkbox-field-text">${quoteAttr(labelText)}</span></label>`;
    return { element: wrapper, code };
  };

  const renderVanillaSwitch = ({ props, meta }) => {
    const previewState = String(meta.state || "default");
    const labelText = String(props.label || "Notifications");
    const checked = asBoolean(props.checked);
    const disabled =
      previewState === "disabled" ||
      asBoolean(props.disabled);

    const wrapper = document.createElement("label");
    const wrapperClasses = ["uif-switch-field"];
    if (disabled) wrapperClasses.push("is-disabled");
    wrapper.className = wrapperClasses.join(" ");

    const input = document.createElement("input");
    const inputClasses = ["uif-switch"];
    if (checked) inputClasses.push("is-checked");
    if (previewState === "hover") inputClasses.push("is-hover");
    if (previewState === "active") inputClasses.push("is-active");
    if (previewState === "focus") inputClasses.push("is-focus-visible");
    if (disabled) inputClasses.push("is-disabled");

    input.className = inputClasses.join(" ");
    input.type = "checkbox";
    input.checked = checked;
    input.disabled = disabled;
    input.setAttribute("role", "switch");

    const text = document.createElement("span");
    text.className = "uif-switch-field-text";
    text.textContent = labelText;

    wrapper.append(input, text);

    const attrs = [
      `class="${quoteAttr(input.className)}"`,
      'type="checkbox"',
      'role="switch"',
    ];
    if (checked) attrs.push("checked");
    if (disabled) attrs.push("disabled");

    const code = `<label class="${quoteAttr(wrapper.className)}"><input ${attrs.join(" ")} /><span class="uif-switch-field-text">${quoteAttr(labelText)}</span></label>`;
    return { element: wrapper, code };
  };

  const renderVanillaButtonGroup = ({ props, meta }) => {
    const element = document.createElement("div");
    const orientation =
      String(props.orientation || "horizontal") === "vertical"
        ? "vertical"
        : "horizontal";
    const justify =
      String(props.justify || "start") === "stretch" ? "stretch" : "start";
    const attached = Boolean(props.attached);
    const variant = String(props.variant || "outline");
    const mode = String(props.mode || "actions") === "toggle"
      ? "toggle"
      : "actions";
    const previewState = String(meta.state || "default");
    const selected = String(props.selected || "1");
    const groupLabel = String(props.groupLabel || "Button group").trim();

    const labels = [
      String(props.primaryLabel || "Day 1"),
      String(props.secondaryLabel || "Day 2"),
      String(props.tertiaryLabel || "Day 3"),
    ];

    element.className = "uif-button-group";
    element.setAttribute("role", "group");
    element.dataset.orientation = orientation;
    element.dataset.justify = justify;
    element.dataset.attached = attached ? "true" : "false";
    if (mode === "toggle" && groupLabel) {
      element.setAttribute("aria-label", groupLabel);
    }

    const buttonCodes = labels.map((label, index) => {
      const optionNumber = String(index + 1);
      const isSelected = mode === "toggle" && selected === optionNumber;
      const result = renderVanillaButton({
        props: {
          variant,
          type: "button",
        },
        children: label,
        meta: {
          state: isSelected ? "active" : previewState,
        },
      });

      if (mode === "toggle") {
        const ariaPressed = isSelected ? "true" : "false";
        result.element.setAttribute("aria-pressed", ariaPressed);
        result.code = result.code.replace(
          "<button ",
          `<button aria-pressed="${ariaPressed}" `,
        );
      }

      element.append(result.element);
      return result.code;
    });

    const groupAttrs = [
      'class="uif-button-group"',
      'role="group"',
      `data-orientation="${quoteAttr(orientation)}"`,
      `data-attached="${attached ? "true" : "false"}"`,
      `data-justify="${quoteAttr(justify)}"`,
    ];
    if (mode === "toggle" && groupLabel) {
      groupAttrs.push(`aria-label="${quoteAttr(groupLabel)}"`);
    }

    const code = `<div ${groupAttrs.join(" ")}>${buttonCodes.join("")}</div>`;
    return { element, code };
  };

  const renderVanillaRadio = ({ props, meta }) => {
    const previewState = String(meta.state || "default");
    const labelText = String(props.label || "Option A");
    const checked = asBoolean(props.checked);
    const disabled =
      previewState === "disabled" ||
      asBoolean(props.disabled);

    const wrapper = document.createElement("label");
    const wrapperClasses = ["uif-radio-field"];
    if (disabled) wrapperClasses.push("is-disabled");
    wrapper.className = wrapperClasses.join(" ");

    const input = document.createElement("input");
    const inputClasses = ["uif-radio"];
    if (checked) inputClasses.push("is-checked");
    if (previewState === "hover") inputClasses.push("is-hover");
    if (previewState === "active") inputClasses.push("is-active");
    if (previewState === "focus") inputClasses.push("is-focus-visible");
    if (disabled) inputClasses.push("is-disabled");

    input.className = inputClasses.join(" ");
    input.type = "radio";
    input.checked = checked;
    input.disabled = disabled;

    const text = document.createElement("span");
    text.className = "uif-radio-field-text";
    text.textContent = labelText;

    wrapper.append(input, text);

    const attrs = [
      `class="${quoteAttr(input.className)}"`,
      'type="radio"',
    ];
    if (checked) attrs.push("checked");
    if (disabled) attrs.push("disabled");

    const code = `<label class="${quoteAttr(wrapper.className)}"><input ${attrs.join(" ")} /><span class="uif-radio-field-text">${quoteAttr(labelText)}</span></label>`;
    return { element: wrapper, code };
  };

  const renderVanillaBadge = ({ props, children }) => {
    const variant = String(props.variant || "default");
    const size = String(props.size || "md");
    const startIcon = normalizeIconName(props.startIcon);
    const rawText =
      typeof children === "undefined" ? "Badge" : String(children || "");

    const element = document.createElement("span");
    const classes = ["uif-badge"];
    if (variant && variant !== "default") classes.push(variant);
    if (size === "sm") classes.push("sm");
    element.className = classes.join(" ");

    if (startIcon) {
      const icon = createIconElement({ name: startIcon, decorative: true });
      if (icon) element.append(icon);
    }

    const textSpan = document.createElement("span");
    textSpan.className = "uif-badge-text";
    textSpan.textContent = rawText;
    element.append(textSpan);

    const codeClasses = classes.map((c) => quoteAttr(c)).join(" ");
    const iconMarkup = startIcon ? iconCode({ name: startIcon, decorative: true }) : "";
    const code = `<span class="${codeClasses}">${iconMarkup}<span class="uif-badge-text">${quoteAttr(rawText)}</span></span>`;

    return { element, code };
  };

  const renderVanillaTextarea = ({ props }) => {
    const placeholder = String(props.placeholder || "");
    const value = String(props.value || "");
    const disabled = asBoolean(props.disabled);
    const readonly = asBoolean(props.readonly);
    const rows = props.rows || "3";

    const element = document.createElement("textarea");
    element.className = "uif-textarea";
    element.placeholder = placeholder;
    element.value = value;
    element.rows = Number(rows);
    if (disabled) { element.disabled = true; element.classList.add("is-disabled"); }
    if (readonly) element.readOnly = true;

    const attrs = [`class="uif-textarea"`, `placeholder="${quoteAttr(placeholder)}"`, `rows="${rows}"`];
    if (disabled) attrs.push("disabled");
    if (readonly) attrs.push("readonly");
    const code = `<textarea ${attrs.join(" ")}>${quoteAttr(value)}</textarea>`;

    return { element, code };
  };

  const renderVanillaAvatar = ({ props }) => {
    const initials = String(props.initials || "TB");
    const size = String(props.size || "md");
    const src = String(props.src || "");

    const element = document.createElement("span");
    const classes = ["uif-avatar"];
    if (size && size !== "md") classes.push(size);
    element.className = classes.join(" ");
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", initials);

    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = initials;
      element.append(img);
    } else {
      const span = document.createElement("span");
      span.className = "uif-avatar-initials";
      span.textContent = initials;
      element.append(span);
    }

    const codeClasses = classes.join(" ");
    const inner = src
      ? `<img src="${quoteAttr(src)}" alt="${quoteAttr(initials)}" />`
      : `<span class="uif-avatar-initials">${quoteAttr(initials)}</span>`;
    const code = `<span class="${codeClasses}" role="img" aria-label="${quoteAttr(initials)}">${inner}</span>`;

    return { element, code };
  };

  const renderVanillaAccordion = ({ props }) => {
    const items = Number(props.items || 3);
    const openIndex = Number(props.openIndex || 0);

    const wrapper = document.createElement("div");
    wrapper.className = "uif-accordion";

    let codeLines = ['<div class="uif-accordion">'];
    for (let i = 0; i < items; i++) {
      const details = document.createElement("details");
      details.className = "uif-accordion-item";
      if (i === openIndex) details.open = true;
      const summary = document.createElement("summary");
      summary.textContent = `Item ${i + 1}`;
      const content = document.createElement("div");
      content.className = "uif-accordion-item-content";
      content.innerHTML = `<p>Content for item ${i + 1}</p>`;
      details.append(summary, content);
      wrapper.append(details);

      const openAttr = i === openIndex ? " open" : "";
      codeLines.push(`  <details class="uif-accordion-item"${openAttr}>`);
      codeLines.push(`    <summary>Item ${i + 1}</summary>`);
      codeLines.push(`    <div class="uif-accordion-item-content"><p>Content for item ${i + 1}</p></div>`);
      codeLines.push(`  </details>`);
    }
    codeLines.push("</div>");

    return { element: wrapper, code: codeLines.join("\n") };
  };

  let nextTabsPreview = 0;
  const renderVanillaTabs = ({ props }) => {
    const tabCount = Number(props.tabs || 3);
    const activeIndex = Math.min(Number(props.active || 0), tabCount - 1);
    const orientation = props.orientation === "vertical" ? "vertical" : "horizontal";
    const scale = ["small", "medium", "large"].includes(props.scale) ? props.scale : "medium";
    const prefix = `tabs-preview-${++nextTabsPreview}`;
    const wrapper = document.createElement("div");
    wrapper.className = "uif-tabs";
    wrapper.dataset.scale = scale;
    const list = document.createElement("uif-tab-list");
    list.setAttribute("aria-label", "Example tabs");
    list.setAttribute("orientation", orientation);
    wrapper.append(list);
    for (let i = 0; i < tabCount; i++) {
      const tab = document.createElement("uif-tab");
      tab.setAttribute("label", `Tab ${i + 1}`);
      tab.setAttribute("controls", `${prefix}-panel-${i}`);
      tab.toggleAttribute("selected", i === activeIndex);
      list.append(tab);
      const panel = document.createElement("uif-tab-panel");
      panel.id = `${prefix}-panel-${i}`;
      panel.toggleAttribute("hidden", i !== activeIndex);
      panel.textContent = `Panel content for Tab ${i + 1}`;
      wrapper.append(panel);
    }
    return { element: wrapper, code: wrapper.outerHTML };
  };

  // ─── Divider ──────────────────────────────────

  const renderVanillaDivider = ({ props }) => {
    const variant = String(props.variant || "default");
    const orientation = String(props.orientation || "horizontal");

    const element = document.createElement("hr");
    element.className = "uif-divider";
    if (variant === "subtle") element.classList.add("subtle");
    if (orientation === "vertical") {
      element.setAttribute("aria-orientation", "vertical");
      element.style.display = "inline-block";
      element.style.blockSize = "3rem";
    }

    const classes = ["uif-divider"];
    if (variant === "subtle") classes.push("subtle");
    const attrs = [];
    if (orientation === "vertical") attrs.push('aria-orientation="vertical"');
    const code = `<hr class="${classes.join(" ")}"${attrs.length ? " " + attrs.join(" ") : ""} />`;

    return { element, code };
  };

  const renderVanillaForm = ({ props }) => {
    const borderless = asBoolean(props.borderless);
    const labelPosition = String(props.labelPosition || "top");
    const invalid = asBoolean(props.invalid);
    const actionsAlign = String(props.actionsAlign || "end");

    const form = document.createElement("form");
    const formClasses = ["uif-form"];
    if (borderless) formClasses.push("borderless");
    form.className = formClasses.join(" ");
    form.setAttribute("novalidate", "");

    // Field 1
    const field1 = document.createElement("div");
    const field1Classes = ["uif-form-field"];
    if (invalid) field1Classes.push("is-invalid");
    field1.className = field1Classes.join(" ");
    if (labelPosition === "side") field1.dataset.labelPosition = "side";

    const label1 = document.createElement("label");
    label1.className = "uif-field-label";
    label1.innerHTML = '<span class="uif-label-content"><span class="uif-label-content-text">Email</span></span><span class="uif-field-label-required" aria-hidden="true">*</span>';

    const input1 = document.createElement("input");
    input1.className = "uif-input";
    input1.type = "email";
    input1.placeholder = "you@example.com";

    if (labelPosition === "side") {
      const body1 = document.createElement("div");
      body1.className = "uif-form-field-body";
      body1.append(input1);
      if (invalid) {
        const helper = document.createElement("p");
        helper.className = "uif-form-field-helper";
        helper.textContent = "Please enter a valid email address.";
        body1.append(helper);
      }
      field1.append(label1, body1);
    } else {
      field1.append(label1, input1);
      if (invalid) {
        const helper = document.createElement("p");
        helper.className = "uif-form-field-helper";
        helper.textContent = "Please enter a valid email address.";
        field1.append(helper);
      }
    }

    // Field 2
    const field2 = document.createElement("div");
    field2.className = "uif-form-field";
    if (labelPosition === "side") field2.dataset.labelPosition = "side";

    const label2 = document.createElement("label");
    label2.className = "uif-field-label";
    label2.innerHTML = '<span class="uif-label-content"><span class="uif-label-content-text">Password</span></span>';

    const input2 = document.createElement("input");
    input2.className = "uif-input";
    input2.type = "password";

    if (labelPosition === "side") {
      const body2 = document.createElement("div");
      body2.className = "uif-form-field-body";
      body2.append(input2);
      field2.append(label2, body2);
    } else {
      field2.append(label2, input2);
    }

    // Actions
    const actions = document.createElement("div");
    actions.className = "uif-form-actions";
    if (actionsAlign !== "end") actions.dataset.align = actionsAlign;

    const btn = document.createElement("button");
    btn.className = "uif-button solid";
    btn.type = "submit";
    btn.innerHTML = '<span class="uif-label-content"><span class="uif-label-content-text">Sign in</span></span>';
    actions.append(btn);

    form.append(field1, field2, actions);

    const lp = labelPosition === "side" ? ' data-label-position="side"' : "";
    const inv = invalid ? " is-invalid" : "";
    const alignAttr = actionsAlign !== "end" ? ` data-align="${actionsAlign}"` : "";
    const helperCode = invalid ? '\n    <p class="uif-form-field-helper">Please enter a valid email address.</p>' : "";
    const code = `<form class="${formClasses.join(" ")}" novalidate>
  <div class="uif-form-field${inv}"${lp}>
    <label class="uif-field-label"><span class="uif-label-content"><span class="uif-label-content-text">Email</span></span><span class="uif-field-label-required" aria-hidden="true">*</span></label>
    <input class="uif-input" type="email" placeholder="you@example.com" />${helperCode}
  </div>
  <div class="uif-form-field"${lp}>
    <label class="uif-field-label"><span class="uif-label-content"><span class="uif-label-content-text">Password</span></span></label>
    <input class="uif-input" type="password" />
  </div>
  <div class="uif-form-actions"${alignAttr}>
    <button class="uif-button solid" type="submit"><span class="uif-label-content"><span class="uif-label-content-text">Sign in</span></span></button>
  </div>
</form>`;

    return { element: form, code };
  };

  const renderVanillaSelect = ({ props, meta }) => {
    const previewState = String(meta.state || "default");
    const placeholder = String(props.placeholder || "Choose an option");
    const useOptgroups = asBoolean(props.optgroups);
    const disabled = previewState === "disabled" || asBoolean(props.disabled);

    const element = document.createElement("select");
    const classes = ["uif-select"];

    if (previewState === "hover") classes.push("is-hover");
    if (previewState === "active") classes.push("is-active");
    if (previewState === "focus") classes.push("is-focus-visible");
    if (disabled) classes.push("is-disabled");
    classes.push("is-placeholder");

    element.className = classes.join(" ");
    element.disabled = disabled;

    const placeholderOpt = document.createElement("option");
    placeholderOpt.value = "";
    placeholderOpt.disabled = true;
    placeholderOpt.selected = true;
    placeholderOpt.textContent = placeholder;
    element.append(placeholderOpt);

    if (useOptgroups) {
      const group1 = document.createElement("optgroup");
      group1.label = "Fruits";
      ["Apple", "Banana", "Cherry"].forEach((label) => {
        const opt = document.createElement("option");
        opt.value = label.toLowerCase();
        opt.textContent = label;
        group1.append(opt);
      });
      const group2 = document.createElement("optgroup");
      group2.label = "Vegetables";
      ["Carrot", "Potato"].forEach((label) => {
        const opt = document.createElement("option");
        opt.value = label.toLowerCase();
        opt.textContent = label;
        group2.append(opt);
      });
      element.append(group1, group2);
    } else {
      ["Option 1", "Option 2", "Option 3"].forEach((label, i) => {
        const opt = document.createElement("option");
        opt.value = `opt${i + 1}`;
        opt.textContent = label;
        element.append(opt);
      });
    }

    const attrs = [
      `class="${quoteAttr(element.className)}"`,
    ];
    if (disabled) attrs.push("disabled");

    let optionsCode = "";
    optionsCode += `\n  <option value="" disabled selected>${quoteAttr(placeholder)}</option>`;
    if (useOptgroups) {
      optionsCode += `\n  <optgroup label="Fruits">`;
      optionsCode += `\n    <option value="apple">Apple</option>`;
      optionsCode += `\n    <option value="banana">Banana</option>`;
      optionsCode += `\n    <option value="cherry">Cherry</option>`;
      optionsCode += `\n  </optgroup>`;
      optionsCode += `\n  <optgroup label="Vegetables">`;
      optionsCode += `\n    <option value="carrot">Carrot</option>`;
      optionsCode += `\n    <option value="potato">Potato</option>`;
      optionsCode += `\n  </optgroup>`;
    } else {
      optionsCode += `\n  <option value="opt1">Option 1</option>`;
      optionsCode += `\n  <option value="opt2">Option 2</option>`;
      optionsCode += `\n  <option value="opt3">Option 3</option>`;
    }

    const code = `<select ${attrs.join(" ")}>${optionsCode}\n</select>`;
    return { element, code };
  };

  const renderVanillaTooltip = ({ props, children }) => {
    const text = String(props.text || "Tooltip");
    const placement = String(props.placement || "top");
    const showDelay = String(props.showDelay ?? "300");
    const hideDelay = String(props.hideDelay ?? "0");
    const tooltipId = "tooltip-playground-preview";

    const trigger = document.createElement("span");
    trigger.className = "uif-tooltip-trigger";
    trigger.style.setProperty("--uif-tooltip-show-delay", `${showDelay}ms`);
    trigger.style.setProperty("--uif-tooltip-hide-delay", `${hideDelay}ms`);

    const btn = document.createElement("button");
    btn.className = "uif-button outline";
    btn.type = "button";
    btn.setAttribute("aria-describedby", tooltipId);
    btn.textContent = String(children || "Hover me");
    trigger.append(btn);

    const tip = document.createElement("span");
    tip.className = "uif-tooltip";
    tip.id = tooltipId;
    tip.setAttribute("role", "tooltip");
    tip.setAttribute("data-placement", placement);
    tip.textContent = text;
    trigger.append(tip);

    const code = `<span class="uif-tooltip-trigger" style="--uif-tooltip-show-delay: ${quoteAttr(showDelay)}ms; --uif-tooltip-hide-delay: ${quoteAttr(hideDelay)}ms">
  <button class="uif-button outline" type="button" aria-describedby="${tooltipId}">${quoteAttr(String(children || "Hover me"))}</button>
  <span class="uif-tooltip" id="${tooltipId}" role="tooltip" data-placement="${quoteAttr(placement)}">${quoteAttr(text)}</span>
</span>`;

    return { element: trigger, code };
  };

  const renderVanillaLink = ({ props, children, meta }) => {
    const previewState = String(meta.state || "default");
    const rawText =
      typeof children === "undefined" ? "Learn more" : String(children || "");
    const href = String(props.href || "#");
    const startIcon = normalizeIconName(props.startIcon);
    const endIcon = normalizeIconName(props.endIcon);
    const disabled =
      previewState === "disabled" || asBoolean(props.disabled);

    const element = document.createElement("a");
    const classes = ["uif-link"];

    if (previewState === "hover") classes.push("is-hover");
    if (previewState === "active") classes.push("is-active");
    if (previewState === "visited") classes.push("is-visited");
    if (previewState === "focus") classes.push("is-focus-visible");
    if (disabled) classes.push("is-disabled");

    element.className = classes.join(" ");
    if (disabled) {
      element.removeAttribute("href");
      element.setAttribute("aria-disabled", "true");
      element.tabIndex = -1;
    } else {
      element.href = href;
    }

    if (startIcon) {
      const icon = createIconElement({ name: startIcon, decorative: true });
      if (icon) element.append(icon);
    }

    const textNode = document.createTextNode(rawText);
    element.append(textNode);

    if (endIcon) {
      const icon = createIconElement({ name: endIcon, decorative: true });
      if (icon) element.append(icon);
    }

    const attrs = [`class="${quoteAttr(element.className)}"`];
    if (!disabled) attrs.push(`href="${quoteAttr(href)}"`);
    if (disabled) {
      attrs.push('aria-disabled="true"');
      attrs.push('tabindex="-1"');
    }

    const startIconMarkup = startIcon
      ? iconCode({ name: startIcon, decorative: true })
      : "";
    const endIconMarkup = endIcon
      ? iconCode({ name: endIcon, decorative: true })
      : "";

    const code = `<a ${attrs.join(" ")}>${startIconMarkup}${quoteAttr(rawText)}${endIconMarkup}</a>`;
    return { element, code };
  };

  // ─── Calendar ─────────────────────────────────────────────────────
  const renderVanillaCalendar = ({ props, meta }) => {
    const month = String(props.month || "2026-07");
    const selectedDate = String(props.selectedDate || "");
    const rangeStart = Number(props.rangeStart || 0);
    const rangeEnd = Number(props.rangeEnd || 0);
    const hasRange = rangeStart > 0 && rangeEnd >= rangeStart;
    const todayDate = String(props.todayDate || "1");
    const previewState = String(meta.state || "default");
    const hasContainer = props.container !== false;
    const disabled = asBoolean(props.disabled);

    const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const [yearValue, monthValue] = month.split("-");
    const selectedYear = Number(yearValue) || 2026;
    const selectedMonth = Math.max(0, Math.min(11, (Number(monthValue) || 7) - 1));
    const disabledAttr = disabled ? " disabled" : "";

    // Build header with selects
    let headerHtml = `<div class="uif-calendar-header">`;
    headerHtml += `<button type="button" class="uif-button ghost" aria-label="Previous month"${disabledAttr}><span class="uif-icon" style="--uif-icon-src: url('/assets/icons/chevron--left.svg');" aria-hidden="true"></span></button>`;
    headerHtml += `<span class="uif-calendar-selectors">`;
    headerHtml += `<select class="uif-select uif-calendar-header-select" name="month" aria-label="Month"${disabledAttr}>`;
    months.forEach((m, i) => { headerHtml += `<option value="${i}"${i === selectedMonth ? " selected" : ""}>${m}</option>`; });
    headerHtml += `</select>`;
    headerHtml += `<select class="uif-select uif-calendar-header-select" name="year" aria-label="Year"${disabledAttr}>`;
    for (let y = 2020; y <= 2030; y++) { headerHtml += `<option value="${y}"${y === selectedYear ? " selected" : ""}>${y}</option>`; }
    headerHtml += `</select></span>`;
    headerHtml += `<button type="button" class="uif-button ghost" aria-label="Next month"${disabledAttr}><span class="uif-icon" style="--uif-icon-src: url('/assets/icons/chevron.svg');" aria-hidden="true"></span></button>`;
    headerHtml += `</div>`;

    // Build table
    const theadHtml = `<thead><tr>${weekdays.map((d) => `<th scope="col" abbr="${d}">${d}</th>`).join("")}</tr></thead>`;

    let tbodyHtml = "<tbody>";
    let day = 1;
    for (let week = 0; week < 5; week++) {
      tbodyHtml += "<tr>";
      for (let dow = 0; dow < 7; dow++) {
        if (day <= 31) {
          const classes = ["uif-calendar-cell"];
          if (previewState === "hover" && day === 15) classes.push("is-hover");
          if (previewState === "focus" && day === 15) classes.push("is-focus-visible");
          if (selectedDate === String(day)) classes.push("is-selected");
          if (hasRange && day === rangeStart) classes.push("is-range-start");
          if (hasRange && day > rangeStart && day < rangeEnd) classes.push("is-range-middle");
          if (hasRange && day === rangeEnd) classes.push("is-range-end");
          if (todayDate === String(day)) classes.push("is-today");
          if (disabled) classes.push("is-disabled");

          const selected = selectedDate === String(day) || (hasRange && day >= rangeStart && day <= rangeEnd) ? "true" : "false";
          const tabindex = day === 1 ? "0" : "-1";
          tbodyHtml += `<td><button type="button" class="${classes.join(" ")}" aria-selected="${selected}" tabindex="${tabindex}"${disabledAttr}>${day}</button></td>`;
          day++;
        } else {
          tbodyHtml += "<td></td>";
        }
      }
      tbodyHtml += "</tr>";
    }
    tbodyHtml += "</tbody>";

    const calendarClasses = ["uif-calendar"];
    if (hasContainer) calendarClasses.push("has-container");
    const html = `<div class="${calendarClasses.join(" ")}">${headerHtml}<table class="uif-calendar-table" role="grid" aria-label="${quoteAttr(month)}">${theadHtml}${tbodyHtml}</table></div>`;

    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;
    const element = wrapper.firstElementChild;

    const code = html;
    return { element, code };
  };

  // ─── Date Picker ──────────────────────────────────────────────────
  const renderVanillaDatePicker = ({ props, meta }) => {
    const previewState = String(meta.state || "default");
    const isOpen = previewState === "open";
    const disabled = previewState === "disabled";
    const day = String(props.day || "");
    const month = String(props.month || "");
    const year = String(props.year || "");
    const disabledAttr = disabled ? " disabled" : "";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDay = Number(day);
    const selectedMonth = Number(month);
    const selectedYear = Number(year);
    const visibleYear = selectedYear >= 1900 && selectedYear <= 2100
      ? selectedYear
      : today.getFullYear();
    const visibleMonth = selectedMonth >= 1 && selectedMonth <= 12
      ? selectedMonth - 1
      : today.getMonth();
    const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const weekdayNames = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

    const rootClasses = ["uif-input-field", "date"];
    if (isOpen) rootClasses.push("is-open");

    // Use a "-picker-" id namespace for the rendered Datepicker's own inputs so
    // they never collide with the external playground config controls, which
    // use "date-picker-playground-<name>". A shared id makes both #id and
    // label[for] ambiguous and lets tests accidentally assert against the config
    // panel instead of the real user-facing value.
    let html = `<div class="uif-form-field date-picker-field">`;
    html += `<label class="uif-field-label" id="date-picker-playground-label" for="date-picker-playground-picker-day"><span class="uif-label-content"><span class="uif-label-content-text">Travel date</span></span></label>`;
    html += `<div class="${rootClasses.join(" ")}" role="group" aria-labelledby="date-picker-playground-label">`;
    html += `<div class="date-segments">`;
    html += `<input class="date-segment day" id="date-picker-playground-picker-day" type="text" inputmode="numeric" maxlength="2" placeholder="DD" aria-label="Day" value="${quoteAttr(day)}"${disabledAttr}>`;
    html += `<span class="date-separator">/</span>`;
    html += `<input class="date-segment month" id="date-picker-playground-picker-month" type="text" inputmode="numeric" maxlength="2" placeholder="MM" aria-label="Month" value="${quoteAttr(month)}"${disabledAttr}>`;
    html += `<span class="date-separator">/</span>`;
    html += `<input class="date-segment year" id="date-picker-playground-picker-year" type="text" inputmode="numeric" maxlength="4" placeholder="YYYY" aria-label="Year" value="${quoteAttr(year)}"${disabledAttr}>`;
    html += `</div>`;
    html += `<span class="uif-input-field-control">`;
    html += `<button type="button" aria-label="Open calendar" aria-expanded="${isOpen}" aria-haspopup="grid" aria-controls="date-picker-playground-calendar"${disabledAttr}>`;
    html += `<span class="uif-icon" style="--uif-icon-src: url('/assets/icons/calendar.svg');" aria-hidden="true"></span>`;
    html += `</button></span>`;
    html += `<div class="uif-calendar" id="date-picker-playground-calendar"><div class="uif-calendar-header">`;
    html += `<button type="button" class="uif-button ghost" aria-label="Previous month"><span class="uif-icon" style="--uif-icon-src: url('/assets/icons/chevron--left.svg');" aria-hidden="true"></span></button>`;
    html += `<span class="uif-calendar-selectors"><select class="uif-select uif-calendar-header-select" name="month" aria-label="Month">`;
    monthNames.forEach((m, i) => { html += `<option value="${i}"${i === visibleMonth ? " selected" : ""}>${m}</option>`; });
    html += `</select><select class="uif-select uif-calendar-header-select" name="year" aria-label="Year">`;
    for (let y = 2020; y <= 2030; y++) { html += `<option value="${y}"${y === visibleYear ? " selected" : ""}>${y}</option>`; }
    html += `</select></span>`;
    html += `<button type="button" class="uif-button ghost" aria-label="Next month"><span class="uif-icon" style="--uif-icon-src: url('/assets/icons/chevron.svg');" aria-hidden="true"></span></button>`;
    const monthLabel = `${monthNames[visibleMonth]} ${visibleYear}`;
    html += `</div><table class="uif-calendar-table" role="grid" aria-label="${monthLabel}"><thead><tr>`;
    weekdayNames.forEach((d) => { html += `<th scope="col">${d}</th>`; });
    html += `</tr></thead><tbody>`;
    const firstDay = new Date(visibleYear, visibleMonth, 1);
    const daysInMonth = new Date(visibleYear, visibleMonth + 1, 0).getDate();
    const startDow = (firstDay.getDay() + 6) % 7;
    let d = 1;
    let started = false;
    for (let w = 0; w < 6; w++) {
      if (d > daysInMonth) break;
      html += "<tr>";
      for (let dow = 0; dow < 7; dow++) {
        if (!started && dow < startDow) {
          html += "<td></td>";
        } else if (d <= daysInMonth) {
          started = true;
          const date = new Date(visibleYear, visibleMonth, d);
          const classes = ["uif-calendar-cell"];
          const isSelected = selectedDay === d && selectedMonth === visibleMonth + 1 && selectedYear === visibleYear;
          const isToday = date.toDateString() === today.toDateString();
          if (isSelected) classes.push("is-selected");
          if (isToday) classes.push("is-today");
          html += `<td><button type="button" class="${classes.join(" ")}" aria-selected="${isSelected ? "true" : "false"}" tabindex="${d === 1 ? "0" : "-1"}">${d}</button></td>`;
          d++;
        } else {
          html += "<td></td>";
        }
      }
      html += "</tr>";
    }
    html += `</tbody></table></div></div></div>`;

    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;
    const element = wrapper.firstElementChild;

    return { element, code: html };
  };

  // ─── Table ────────────────────────────────────

  const TABLE_ROWS = [
    ["Mallorca", "15 Aug 2025", "7 nights", "€499"],
    ["Tenerife", "22 Aug 2025", "14 nights", "€799"],
    ["Lanzarote", "01 Sep 2025", "10 nights", "€649"],
    ["Fuerteventura", "10 Sep 2025", "7 nights", "€529"],
    ["Rhodes", "18 Sep 2025", "7 nights", "€589"],
  ];

  const renderVanillaTable = ({ props }) => {
    const density = String(props.density || "default");
    const selection = String(props.selection || "none");
    const sortable = props.sortable === true || props.sortable === "true";
    const resizable = props.resizable === true || props.resizable === "true";

    const tableClasses = ["uif-table"];
    if (density !== "default") tableClasses.push(`uif-table--${density}`);
    const tableAttrs = [`class="${tableClasses.join(" ")}"`];
    if (selection !== "none") tableAttrs.push(`data-selection="${selection}"`);

    const hasCheckboxes = selection === "multi";
    const headers = ["Destination", "Departure", "Duration", "Price"];

    let theadCells = "";
    if (hasCheckboxes) {
      theadCells += `<th><input type="checkbox" aria-label="Select all" /></th>`;
    }
    headers.forEach((h) => {
      const sortAttr = sortable ? ' aria-sort="none"' : "";
      const resizeAttr = resizable ? " data-resizable" : "";
      theadCells += `<th${sortAttr}${resizeAttr}>${h}</th>`;
    });

    let tbodyRows = "";
    TABLE_ROWS.forEach((row) => {
      let cells = "";
      if (hasCheckboxes) cells += `<td><input type="checkbox" /></td>`;
      row.forEach((cell) => { cells += `<td>${cell}</td>`; });
      tbodyRows += `<tr>${cells}</tr>`;
    });

    const html = `<div class="uif-table-wrapper"><table ${tableAttrs.join(" ")}><thead><tr>${theadCells}</tr></thead><tbody>${tbodyRows}</tbody></table></div>`;

    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;
    const element = wrapper.firstElementChild;

    return { element, code: html };
  };


  const renderVanillaDialog = ({ props }) => {
    const title = String(props.title || "Confirm action");
    const description = String(
      props.description || "Review the information before continuing.",
    );
    const dismissible =
      props.dismissible === undefined ? true : asBoolean(props.dismissible);
    const open = props.open === undefined ? true : asBoolean(props.open);
    const confirmLabel = String(props.confirmLabel || "Confirm");
    const cancelLabel = String(props.cancelLabel || "Cancel");

    const element = document.createElement("uif-dialog");
    element.setAttribute("title", title);
    if (description) element.setAttribute("description", description);
    element.setAttribute("dismissible", String(dismissible));
    element.setAttribute("confirm-label", confirmLabel);
    element.setAttribute("cancel-label", cancelLabel);
    if (open) element.setAttribute("open", "");

    const content = document.createElement("p");
    content.textContent = "Dialog content";
    element.append(content);

    const attrs = [
      `title="${quoteAttr(title)}"`,
      description ? `description="${quoteAttr(description)}"` : "",
      `dismissible="${dismissible ? "true" : "false"}"`,
      `confirm-label="${quoteAttr(confirmLabel)}"`,
      `cancel-label="${quoteAttr(cancelLabel)}"`,
      open ? "open" : "",
    ].filter(Boolean);

    const code =
      `<uif-dialog ${attrs.join(" ")}>\n  <p>Dialog content</p>\n</uif-dialog>`;

    return { element, code };
  };

  // ─── ProgressCircle ───────────────────────────

  const renderVanillaProgressCircle = ({ props }) => {
    const rawValue = props.value;
    const determinate = rawValue !== undefined && rawValue !== null && String(rawValue) !== "";
    const parsed = Number(rawValue);
    const value = determinate && Number.isFinite(parsed)
      ? Math.min(100, Math.max(0, parsed))
      : null;
    const size = ["sm", "md", "lg"].includes(String(props.size)) ? String(props.size) : "md";
    const label = String(props.label || (value === null ? "Loading" : "Progress"));

    const element = document.createElement("uif-progress-circle");
    element.setAttribute("label", label);
    element.setAttribute("size", size);
    if (value !== null) element.setAttribute("value", String(value));

    const attrs = [
      `label="${quoteAttr(label)}"`,
      size !== "md" ? `size="${size}"` : "",
      value !== null ? `value="${value}"` : "",
    ].filter(Boolean);

    return { element, code: `<uif-progress-circle ${attrs.join(" ")}></uif-progress-circle>` };
  };

  const renderVanillaStatusLight = ({ props, children }) => {
    const element = document.createElement("uif-status-light");
    if (props.variant !== undefined) element.setAttribute("variant", String(props.variant));
    if (props.size !== undefined) element.setAttribute("size", String(props.size));
    element.textContent = children === undefined ? "Status" : String(children);
    const container = document.createElement("div");
    container.style.inlineSize = "100%";
    container.dataset.scale = ["small", "medium", "large"].includes(props.scale) ? props.scale : "medium";
    container.append(element);
    return { element: container, code: container.outerHTML };
  };
  const renderVanillaMeter = ({ props, children }) => {
    const element = document.createElement("uif-meter");
    if (props.label !== undefined) element.setAttribute("label", String(props.label));
    if (props.value !== undefined) element.setAttribute("value", String(props.value));
    if (props.min !== undefined) element.setAttribute("min", String(props.min));
    if (props.max !== undefined) element.setAttribute("max", String(props.max));
    if (props.variant !== undefined) element.setAttribute("variant", String(props.variant));
    if (props.size !== undefined) element.setAttribute("size", String(props.size));
    if (props.valueText !== undefined) element.setAttribute("value-text", String(props.valueText));
    const container = document.createElement("div");
    container.style.inlineSize = "100%";
    container.dataset.scale = ["small", "medium", "large"].includes(props.scale) ? props.scale : "medium";
    container.append(element);
    return { element: container, code: container.outerHTML };
  };
  const renderVanillaProgressBar = ({ props, children }) => {
    const element = document.createElement("uif-progress-bar");
    if (props.value !== undefined) element.setAttribute("value", String(props.value));
    if (props.variant !== undefined) element.setAttribute("variant", String(props.variant));
    if (props.size !== undefined) element.setAttribute("size", String(props.size));
    if (props.label !== undefined) element.setAttribute("label", String(props.label));
    if (asBoolean(props.showValue)) element.setAttribute("show-value", "");
    if (asBoolean(props.indeterminate)) element.setAttribute("indeterminate", "");
    const container = document.createElement("div");
    container.style.inlineSize = "100%";
    container.dataset.scale = ["small", "medium", "large"].includes(props.scale) ? props.scale : "medium";
    container.append(element);
    return { element: container, code: container.outerHTML };
  };
  const renderVanillaInlineAlert = ({ props }) => {
    const element = document.createElement("uif-inline-alert");
    if (props.variant !== undefined && props.variant !== "default") element.setAttribute("variant", String(props.variant));
    if (props.title !== undefined) element.setAttribute("title", String(props.title));
    if (props.description !== undefined) element.setAttribute("description", String(props.description));
    if (props.icon !== undefined && String(props.icon).length > 0) element.setAttribute("icon", String(props.icon));
    if (props.size !== undefined) element.setAttribute("size", String(props.size));
    if (asBoolean(props.dismissible)) element.setAttribute("dismissible", "");
    if (props.actionLabel !== undefined && String(props.actionLabel).length > 0) element.setAttribute("action-label", String(props.actionLabel));
    if (props.actionHref !== undefined && String(props.actionHref).length > 0) element.setAttribute("action-href", String(props.actionHref));
    const container = document.createElement("div");
    container.style.inlineSize = "100%";
    container.dataset.scale = ["small", "medium", "large"].includes(props.scale) ? props.scale : "medium";
    container.append(element);
    return { element: container, code: container.outerHTML };
  };
  const renderVanillaToast = ({ props }) => {
    const region = document.createElement("uif-toast-region");
    region.setAttribute("label", "Notifications");
    region.setAttribute("position", String(props.position || "top-end"));
    const toast = document.createElement("uif-toast");
    toast.setAttribute("message", String(props.message || "Your booking was saved."));
    toast.setAttribute("variant", String(props.variant || "info"));
    toast.setAttribute("duration", String(props.duration ?? "0"));
    if (props.urgency && props.urgency !== "auto") toast.setAttribute("urgency", String(props.urgency));
    if (props.actionLabel) toast.setAttribute("action-label", String(props.actionLabel));
    region.append(toast);
    const container = document.createElement("div");
    container.style.position = "relative";
    container.style.minBlockSize = "14rem";
    container.style.inlineSize = "100%";
    container.append(region);
    return { element: container, code: container.innerHTML };
  };

  const renderVanillaPopover = ({ props }) => {
    const wrapper = document.createElement("div");
    wrapper.style.minBlockSize = "12rem";
    wrapper.style.inlineSize = "100%";
    wrapper.style.minInlineSize = "0";
    const trigger = document.createElement("button");
    trigger.id = "popover-playground-trigger";
    trigger.className = "uif-button outline uif-popover-trigger";
    trigger.type = "button";
    trigger.textContent = String(props.triggerLabel || "Show booking details");
    const popover = document.createElement("uif-popover");
    popover.setAttribute("trigger", trigger.id);
    popover.setAttribute("label", String(props.label || "Booking details"));
    popover.setAttribute("placement", String(props.placement || "bottom"));
    const content = document.createElement("p");
    content.textContent = String(props.content || "Your fare can be changed before departure.");
    const link = document.createElement("a");
    link.href = "#popover-playground-controls";
    link.textContent = "Review fare conditions";
    popover.append(content, link);
    wrapper.append(trigger, popover);
    return { element: wrapper, code: wrapper.innerHTML };
  };

  const renderVanillaBreadcrumbs = ({ props }) => {
    const element = document.createElement("uif-breadcrumbs");
    element.setAttribute("label", String(props.label || "Breadcrumb"));
    element.setAttribute("separator", String(props.separator || "/"));
    element.setAttribute("collapse-at", String(props.collapseAt || 4));
    ["Home", "Holidays", "Spain", "Mallorca", "Booking"].forEach((label, index, labels) => {
      const item = document.createElement(index === labels.length - 1 ? "span" : "a");
      if (item instanceof HTMLAnchorElement) item.href = `#${label.toLowerCase()}`;
      if (index === labels.length - 1) item.setAttribute("aria-current", "page");
      item.textContent = label;
      element.append(item);
    });
    return { element, code: element.outerHTML };
  };

  const renderVanillaCard = ({ props }) => {
    const element = document.createElement("uif-card");
    element.setAttribute("title", String(props.title || "Mallorca escape"));
    element.setAttribute("layout", String(props.layout || "vertical"));
    element.setAttribute("action-label", String(props.actionLabel || "View Mallorca escape"));
    if (asBoolean(props.selectable)) element.setAttribute("selectable", "");
    else element.setAttribute("href", "#mallorca");
    if (asBoolean(props.selected)) element.setAttribute("selected", "");
    const media = document.createElement("div");
    media.setAttribute("slot", "media");
    media.textContent = "Coastal holiday";
    const body = document.createElement("p");
    body.setAttribute("slot", "body");
    body.textContent = "Seven nights with breakfast and direct flights.";
    const footer = document.createElement("strong");
    footer.setAttribute("slot", "footer");
    footer.textContent = "From €499";
    element.append(media, body, footer);
    return { element, code: element.outerHTML };
  };

  const renderVanillaTag = ({ props }) => {
    const group = document.createElement("uif-tag-group");
    group.setAttribute("label", "Selected filters");
    group.setAttribute("overflow", String(props.overflow || "wrap"));
    [String(props.label || "Family"), "Beach", "Breakfast included"].forEach((label, index) => {
      const tag = document.createElement("uif-tag");
      tag.setAttribute("label", label);
      tag.setAttribute("size", String(props.size || "md"));
      if (index === 0 && props.icon) tag.setAttribute("icon", String(props.icon));
      if (asBoolean(props.removable)) tag.setAttribute("removable", "");
      group.append(tag);
    });
    return { element: group, code: group.outerHTML };
  };

  const renderVanillaSkeleton = ({ props }) => {
    const region = document.createElement("section");
    region.setAttribute("aria-busy", "true");
    region.setAttribute("aria-label", "Loading holiday details");
    const element = document.createElement("uif-skeleton");
    element.setAttribute("shape", String(props.shape || "text"));
    element.setAttribute("lines", String(props.lines || 3));
    region.append(element);
    return { element: region, code: region.outerHTML };
  };

  const renderVanillaIllustratedMessage = ({ props }) => {
    const element = document.createElement("uif-illustrated-message");
    if (props.preset !== undefined) element.setAttribute("preset", String(props.preset));
    if (props.heading !== undefined && String(props.heading).length > 0) element.setAttribute("heading", String(props.heading));
    if (props.description !== undefined && String(props.description).length > 0) element.setAttribute("description", String(props.description));
    if (props.illustrationIcon !== undefined && String(props.illustrationIcon).length > 0) element.setAttribute("illustration-icon", String(props.illustrationIcon));
    if (props.actionLabel !== undefined && String(props.actionLabel).length > 0) element.setAttribute("action-label", String(props.actionLabel));
    if (props.actionHref !== undefined && String(props.actionHref).length > 0) element.setAttribute("action-href", String(props.actionHref));
    if (props.actionVariant !== undefined) element.setAttribute("action-variant", String(props.actionVariant));
    if (props.size !== undefined) element.setAttribute("size", String(props.size));
    const container = document.createElement("div");
    container.style.inlineSize = "100%";
    container.dataset.scale = ["small", "medium", "large"].includes(props.scale) ? props.scale : "medium";
    container.append(element);
    return { element: container, code: container.outerHTML };
  };

  const renderVanillaInputControl = ({ props }, kind) => {
    const element = document.createElement(`uif-${kind}`);
    const attributes = {
      label: "label",
      name: "name",
      value: "value",
      placeholder: "placeholder",
      min: "min",
      max: "max",
      step: "step",
      format: "format",
      currency: "currency",
      locale: "locale",
      size: "size",
      lower: "lower",
      upper: "upper",
      minLabel: "min-label",
      maxLabel: "max-label",
      error: "error",
    };
    Object.entries(attributes).forEach(([property, attribute]) => {
      if (props[property] !== undefined && String(props[property]) !== "") {
        element.setAttribute(attribute, String(props[property]));
      }
    });
    ["disabled", "readonly", "invalid", "quiet"].forEach((property) => {
      if (asBoolean(props[property])) element.setAttribute(property, "");
    });
    if (kind === "segmented-control") {
      [
        ["list", "List", "list"],
        ["grid", "Grid", "view"],
        ["map", "Map", "location"],
      ].forEach(([value, label, icon], index) => {
        const option = document.createElement("span");
        option.dataset.value = value;
        option.dataset.label = label;
        option.dataset.icon = icon;
        if (index === 2 && asBoolean(props.disableLast)) option.dataset.disabled = "";
        element.append(option);
      });
    }
    return { element, code: element.outerHTML };
  };

  const renderVanillaComboBox = ({ props }) => {
    const element = document.createElement("uif-combo-box");
    element.setAttribute("label", String(props.label || "Destination"));
    element.setAttribute("name", "destination");
    element.setAttribute("placeholder", String(props.placeholder || "Search destinations"));
    ["freeform", "loading", "readonly", "disabled", "invalid"].forEach((property) => {
      if (asBoolean(props[property])) element.setAttribute(property, "");
    });
    if (props.error) element.setAttribute("error", String(props.error));
    [
      ["pmi", "Palma de Mallorca", "Palma de Mallorca — PMI"],
      ["tfs", "Tenerife", "Tenerife — TFS"],
      ["lpa", "Gran Canaria", "Gran Canaria — LPA"],
      ["fao", "Faro", "Faro — FAO"],
    ].forEach(([value, textValue, label]) => {
      const option = document.createElement("uif-combo-box-option");
      option.setAttribute("value", value);
      option.setAttribute("text-value", textValue);
      const name = document.createElement("strong");
      name.textContent = label;
      option.append(name);
      element.append(option);
    });
    return withContainerScale({ element, code: element.outerHTML }, props);
  };

  const renderVanillaDropZone = ({ props }) => {
    const element = document.createElement("uif-drop-zone");
    element.setAttribute("label", String(props.label || "Travel documents"));
    element.setAttribute("description", String(props.description || "PDF or image files"));
    element.setAttribute("name", "documents");
    element.setAttribute("accept", String(props.accept || ".pdf,image/*"));
    ["multiple", "loading", "disabled", "invalid"].forEach((property) => {
      if (asBoolean(props[property])) element.setAttribute(property, "");
    });
    if (props.error) element.setAttribute("error", String(props.error));
    return { element, code: element.outerHTML };
  };

  const renderVanillaTreeView = ({ props }) => {
    const element = document.createElement("uif-tree-view");
    element.setAttribute("label", String(props.label || "Destinations"));
    element.setAttribute("selection", ["single", "multiple", "none"].includes(props.selection) ? props.selection : "multiple");
    if (asBoolean(props.reorderable)) element.setAttribute("reorderable", "");

    const item = (value, label, attributes = {}, children = []) => {
      const node = document.createElement("uif-tree-item");
      node.setAttribute("value", value);
      node.setAttribute("label", label);
      Object.entries(attributes).forEach(([name, enabled]) => {
        if (enabled) node.setAttribute(name, "");
      });
      node.append(...children);
      return node;
    };
    element.append(
      item("europe", "Europe", { expanded: true }, [item("spain", "Spain"), item("greece", "Greece")]),
      item("americas", "Americas", {}, [item("mexico", "Mexico"), item("canada", "Canada")]),
    );
    if (asBoolean(props.lazy)) {
      element.append(item("islands", "Islands", { lazy: true }));
      element.addEventListener("uif-load", (event) => {
        if (event.detail.value === "islands") event.detail.resolve([{ value: "crete", label: "Crete" }]);
      });
    }
    return { element, code: element.outerHTML };
  };

  const renderVanillaColorPicker = ({ props }) => {
    const element = document.createElement("uif-color-picker");
    element.setAttribute("label", String(props.label || "Brand color"));
    element.setAttribute("name", "brandColor");
    element.setAttribute("value", String(props.value || "#0066CC"));
    ["readonly", "disabled", "invalid"].forEach((property) => {
      if (asBoolean(props[property])) element.setAttribute(property, "");
    });
    if (props.error) element.setAttribute("error", String(props.error));
    return withContainerScale({ element, code: element.outerHTML }, props);
  };

  global.UIPlaygroundRenderers = {
    renderers: {
      badge: renderVanillaBadge,
      button: renderVanillaButton,
      "button-group": renderVanillaButtonGroup,
      checkbox: renderVanillaCheckbox,
      divider: renderVanillaDivider,
      dialog: renderVanillaDialog,
      icon: renderVanillaIcon,
      input: renderVanillaInput,
      label: renderVanillaLabel,
      link: renderVanillaLink,
      progressCircle: renderVanillaProgressCircle,
      radio: renderVanillaRadio,
      switch: renderVanillaSwitch,
      textarea: renderVanillaTextarea,
      avatar: renderVanillaAvatar,
      accordion: renderVanillaAccordion,
      tabs: renderVanillaTabs,
      tooltip: renderVanillaTooltip,
      select: renderVanillaSelect,
      form: renderVanillaForm,
      calendar: renderVanillaCalendar,
      datePicker: renderVanillaDatePicker,
      table: renderVanillaTable,
      "status-light": renderVanillaStatusLight,
      "meter": renderVanillaMeter,
      "progress-bar": renderVanillaProgressBar,
      "inline-alert": renderVanillaInlineAlert,
      "illustrated-message": renderVanillaIllustratedMessage,
      "toast": (state) => withContainerScale(renderVanillaToast(state), state.props),
      "popover": (state) => withContainerScale(renderVanillaPopover(state), state.props),
      "breadcrumbs": (state) => withContainerScale(renderVanillaBreadcrumbs(state), state.props),
      "card": (state) => withContainerScale(renderVanillaCard(state), state.props),
      "tag": (state) => withContainerScale(renderVanillaTag(state), state.props),
      "skeleton": (state) => withContainerScale(renderVanillaSkeleton(state), state.props),
      "search-field": (state) => withContainerScale(renderVanillaInputControl(state, "search-field"), state.props),
      "number-field": (state) => withContainerScale(renderVanillaInputControl(state, "number-field"), state.props),
      "segmented-control": (state) => withContainerScale(renderVanillaInputControl(state, "segmented-control"), state.props),
      "range-slider": (state) => withContainerScale(renderVanillaInputControl(state, "range-slider"), state.props),
      "combo-box": renderVanillaComboBox,
      "color-picker": renderVanillaColorPicker,
      "drop-zone": renderVanillaDropZone,
      "tree-view": renderVanillaTreeView,

    },
  };
})(window);
