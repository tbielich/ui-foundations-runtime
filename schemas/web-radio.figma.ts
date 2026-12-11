import figma, { html } from "@figma/code-connect/html";
import { RadioProps } from "./web-radio";

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2329-241&m=dev",
  {
    props: {
      className: figma.className([
        "uif-radio",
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
      ariaLabel: figma.enum("Checked", {
        Unchecked: "Radio",
        Checked: "Radio",
      }),
    },
    example: ({ className, checked, disabled, ariaLabel }: RadioProps) => html`<input
      type="radio"
      name="choice"
      value="option"
      class="${className}"
      checked=${checked}
      disabled=${disabled}
      aria-label="${ariaLabel}"
    />`,
  },
);

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2329-250&m=dev",
  {
    props: {
      className: figma.className([
        "uif-radio-field",
        figma.boolean("Is Disabled", { true: "is-disabled", false: undefined }),
      ]),
      disabled: figma.boolean("Is Disabled"),
      control: figma.nestedProps("Radio", { checked: figma.enum("Checked", { Checked: true, Unchecked: false }) }),
      label: figma.string("Text"),
    },
    example: ({ className, control, disabled, label }) => html`<label class="${className}">
      <input class="uif-radio" type="radio" name="choice" value="option" checked=${control.checked} disabled=${disabled} />
      <span class="uif-radio-field-text">${label}</span>
    </label>`,
  },
);
