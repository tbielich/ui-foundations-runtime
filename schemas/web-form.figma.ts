import figma, { html } from "@figma/code-connect/html";

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2070-474&m=dev",
  {
    props: {
      className: figma.className(["uif-form-field", figma.enum("State", { Invalid: "is-invalid" })]),
      label: figma.nestedProps("Label Content", { text: figma.string("Text") }),
      invalid: figma.enum("State", { Invalid: "true" }),
      helperId: figma.boolean("Has Helper Text", { true: "form-field-helper", false: undefined }),
      hideHelper: figma.boolean("Has Helper Text", { true: false, false: true }),
      helperText: figma.enum("State", {
        Default: "Helper text",
        Invalid: "Please enter a valid value",
        Valid: "Looks good",
      }),
    },
    example: ({ className, label, invalid, helperId, hideHelper, helperText }) => html`<div class="${className}">
      <label class="uif-field-label" for="form-field-input">
        <span class="uif-label-content"><span class="uif-label-content-text">${label.text}</span></span>
      </label>
      <input class="uif-input" id="form-field-input" type="text" aria-invalid=${invalid} aria-describedby=${helperId} />
      <p id="form-field-helper" class="uif-form-field-helper" hidden=${hideHelper}>${helperText}</p>
    </div>`,
  },
);
