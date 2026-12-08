import figma, { html } from "@figma/code-connect/html";

figma.connect(
  "https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations?node-id=2969-2644&m=dev",
  {
    props: {
      className: figma.className([
        "uif-calendar",
        figma.enum("Container", { True: "has-container", False: undefined }),
      ]),
    },
    example: ({ className }) => html`
      <div class="${className}">
        <div class="uif-calendar-header">
          <button type="button" class="uif-button ghost" aria-label="Previous month">‹</button>
          <span class="uif-calendar-title"></span>
          <button type="button" class="uif-button ghost" aria-label="Next month">›</button>
        </div>
        <table class="uif-calendar-table" role="grid" aria-label="Calendar">
          <thead>
            <tr>
              <th scope="col">Mon</th><th scope="col">Tue</th><th scope="col">Wed</th>
              <th scope="col">Thu</th><th scope="col">Fri</th><th scope="col">Sat</th>
              <th scope="col">Sun</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
      <script type="module" src="/vendor/ui-foundations/components/calendar.js"></script>
    `,
  },
);
