import figma, { html } from "@figma/code-connect/html";
import { SwitchProps } from "./web-switch";

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2588-385&m=dev",
  {
    props: {
      className: figma.className([
        "uif-switch",
        figma.enum("Checked", {
          Unchecked: undefined,
          Checked: "is-checked",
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
      }),
      disabled: figma.boolean("Disabled"),
      ariaChecked: figma.enum("Checked", {
        Unchecked: false,
        Checked: true,
      }),
      ariaLabel: figma.enum("Checked", {
        Unchecked: "Switch",
        Checked: "Switch",
      }),
    },
    example: ({ className, checked, disabled, ariaChecked, ariaLabel }: SwitchProps) => html`<input
      type="checkbox"
      role="switch"
      class="${className}"
      checked=${checked}
      disabled=${disabled}
      aria-checked="${ariaChecked}"
      aria-label="${ariaLabel}"
    />`,
  },
);

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2589-276&m=dev",
  {
    props: {
      className: figma.className([
        "uif-switch-field",
        figma.boolean("Is Disabled", { true: "is-disabled", false: undefined }),
      ]),
      disabled: figma.boolean("Is Disabled"),
      control: figma.nestedProps("Switch", { checked: figma.enum("Checked", { Checked: true, Unchecked: false }) }),
    },
    example: ({ className, control, disabled }) => html`<label class="${className}">
      <input class="uif-switch" type="checkbox" role="switch" checked=${control.checked} disabled=${disabled} />
      <span class="uif-switch-field-text">Setting</span>
    </label>`,
  },
);
