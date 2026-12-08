import figma, { html } from "@figma/code-connect/html";

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2026-810&m=dev",
  {
    props: {
      className: figma.className([
        "uif-label-content",
        figma.boolean("Has Text", { true: undefined, false: "is-icon-only" }),
      ]),
      text: figma.boolean("Has Text", { true: figma.string("Text"), false: undefined }),
      startIcon: figma.boolean("Has Icon Start", { true: figma.instance("Icon Start"), false: undefined }),
      endIcon: figma.boolean("Has Icon End", { true: figma.instance("Icon End"), false: undefined }),
    },
    example: ({ className, text, startIcon, endIcon }) => html`<span class="${className}">
      ${startIcon}
      <span class="uif-label-content-text">${text}</span>
      ${endIcon}
    </span>`,
  },
);
