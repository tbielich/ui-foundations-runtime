import figma, { html } from "@figma/code-connect/html";

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2797-399&m=dev",
  {
    props: {
      className: figma.className([
        "uif-link",
        figma.enum("State", {
          Default: undefined,
          Hover: "is-hover",
          Active: "is-active",
          Visited: "is-visited",
        }),
        figma.boolean("Disabled", { true: "is-disabled", false: undefined }),
      ]),
      text: figma.string("Text"),
      href: figma.boolean("Disabled", { true: undefined, false: "/destination" }),
      ariaDisabled: figma.boolean("Disabled", { true: "true", false: undefined }),
      startIcon: figma.boolean("Start Icon", { true: figma.children("Start Icon"), false: undefined }),
      endIcon: figma.boolean("End Icon", { true: figma.children("End Icon"), false: undefined }),
    },
    example: ({ className, text, href, ariaDisabled, startIcon, endIcon }) =>
      html`<a class="${className}" href=${href} aria-disabled=${ariaDisabled}>${startIcon}${text}${endIcon}</a>`,
  },
);
