import figma, { html } from "@figma/code-connect/html";
import { CheckboxProps } from "./web-checkbox";

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2142-524&m=dev",
  {
    props: {
      className: figma.className([
        "uif-checkbox",
        figma.enum("Checked", {
          Unchecked: undefined,
          Checked: "is-checked",
          Indeterminate: "is-indeterminate",
        }),
        figma.enum("State", {
          Default: undefined,
          Hover: "is-hover",
        }),
        figma.boolean("Disabled", { true: "is-disabled", false: undefined }),
      ]),
      checked: figma.enum("Checked", {
        Unchecked: false,
        Checked: true,
        Indeterminate: false,
      }),
      disabled: figma.boolean("Disabled"),
      ariaLabel: figma.enum("Checked", {
        Unchecked: "Checkbox",
        Checked: "Checkbox",
        Indeterminate: "Checkbox",
      }),
    },
    example: ({ className, checked, disabled, ariaLabel }: CheckboxProps) => html`<input
      type="checkbox"
      class="${className}"
      checked=${checked}
      disabled=${disabled}
      aria-label="${ariaLabel}"
    />`,
  },
);

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2142-524&m=dev",
  {
    variant: { Checked: "Indeterminate" },
    props: { disabled: figma.boolean("Disabled") },
    example: ({ disabled }) =>
      html`<uif-checkbox aria-label="Checkbox" disabled=${disabled} indeterminate></uif-checkbox>`,
  },
);

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2281-730&m=dev",
  {
    props: {
      disabled: figma.boolean("Is Disabled"),
      control: figma.nestedProps("Checkbox", {
        checked: figma.enum("Checked", { Checked: true, Unchecked: false, Indeterminate: false }),
        mixed: figma.enum("Checked", { Checked: false, Unchecked: false, Indeterminate: true }),
      }),
      label: figma.nestedProps("Label Content", { text: figma.string("Text") }),
    },
    example: ({ disabled, control, label }) => html`<uif-checkbox
      label=${label.text}
      checked=${control.checked}
      indeterminate=${control.mixed}
      disabled=${disabled}
    ></uif-checkbox>`,
  },
);
