```
╭─────────────────╖
│ 16              ║
│            ⬤   ║
│   ██   ██       ║
│   ██   ██  ██   ║
│   ██   ██  ██   ║
│   ░▒███▒░  ██   ║
├─────────────────╢
│   Foundations   ║
╘═════════════════╝
```

# UI Foundations

Keep design and code in sync by default — with tokens, not guesswork.

- **Token-first Brand styles** — values follow the token model; the optional native Base entry shares Brand A sizing with system Sans Serif and native control visuals
- **Design- and code-aligned implementation** — documented token layers and stable mappings connect design and code. Figma is the existing supported design-tool integration.
- **Agent-ready workflows** — structured docs that give AI agents deterministic context
- **Reproducible pipeline** — same input, same output, validated by CI on every change

[Documentation](https://ui-foundations.com/) · [Starter Template](https://github.com/tbielich/ui-foundations-starter) · [npm](https://www.npmjs.com/package/ui-foundations) · [Figma Library](https://www.figma.com/design/uqMsy8fV1fPbQdAzgwlmBA/UI-Foundations)

---

## Why This Exists

Design systems break when design and code drift apart.
Manual syncing is slow, error-prone, and doesn't scale.

UI Foundations solves this with a pipeline that turns Figma variables into
production tokens automatically — and structures everything so AI agents can
work with the system reliably.

---

## Key Features

- **Native Base entry** — `ui-foundations/base.css` retains browser-default controls and document styles while supporting existing UIF behaviors; see [Base usage](docs/base.md)

- **Token-first architecture** — Core → Appearance {Brand, Scheme, Scale} → Semantics → Patterns, with each layer carrying one clear responsibility
- **Figma ↔ code alignment** — stable variable IDs, `codeSyntax.WEB`, and the projection adapter keep Figma and Runtime traceable without forcing breaking renames
- **Multi-brand and dark mode** — `data-brand` and `data-mode` switch independently
- **Agent-ready documentation** — deterministic context for AI-assisted workflows
- **DTCG-compliant output** — 2025.10 format with proper alias syntax and hex colors
- **CI-enforced integrity** — full validation pipeline in one `npm run ci:check`

---

## How It Works

### Token Flow

```
 ┌─────────────────────────────────┐
 │        Figma Variables          │
 └───────────────┬─────────────────┘
                 ▼
 ┌─────────────────────────────────┐
 │  figma/exports/*.tokens.json    │
 └───────────────┬─────────────────┘
                 ▼
 ┌─────────────────────────────────┐
 │       extract-tokens.js         │
 └───────────────┬─────────────────┘
     ┌───────────┼───────────┐
     ▼           ▼           ▼
 ┌───────┐  ┌───────┐  ┌───────┐
 │  CSS  │  │ JSON  │  │ TS/YML│
 └───────┘  └───────┘  └───────┘
```

```
 dist/
 ├── tokens/
 │   ├── css/   ← Custom Properties
 │   ├── json/  ← DTCG-compliant
 │   ├── ts/    ← TypeScript constants
 │   └── tokens.yaml ← Flat index
 ├── core/      ← Reset + Base + Tokens
 ├── ui/        ← Component patterns
 ├── elements/  ← Light-DOM Web Components
 └── main.css   ← Bundled (all layers)
```

### Layering

The token model separates **what a value is**, **which context changes it**, and
**how UI uses it**:

```text
Core
  ↓
Appearance
  ├─ Brand
  ├─ Scheme
  └─ Scale
  ↓
Semantics
  ↓
Patterns
```

- **Core** holds reusable primitives such as palette values, spacing, type, and radii.
- **Appearance** applies independent context axes: Brand, Scheme (light/dark), and Scale.
- **Semantics** gives those values stable UI meaning such as surface, content, foreground, and border roles.
- **Patterns** apply semantic roles to Button, Input, Checkbox, and other UI patterns.

A pattern should normally depend on Semantics rather than reaching directly into
Appearance or Core. This keeps the same pattern meaningful across brands and
schemes.

For example, a Button hover state follows intent rather than a fixed color:

```text
Core color
  → Appearance (Brand + Scheme)
  → Color / Action / Surface / Hover
  → Button / … / Background / Hover
```

Some generated filenames still use older collection names for compatibility.
Those filenames are implementation adapters, not the architectural model. See
[Token Pipeline](docs/token-pipeline.md) for that distinction.

### Component Integration

Every pattern ships with:

```
 ┌────────────┬────────────┬────────────┐
 │ CSS pattern│ Nunjucks   │ Playground │
 ├────────────┼────────────┼────────────┤
 │ Docs page  │ Web Comp.  │ Code Conn. │
 └────────────┴────────────┴────────────┘
```

All surfaces must be present for the pattern to work predictably across
docs, playgrounds, and consumer apps.

---

## For Different Audiences

### Designers

- Use Figma as the design-authoring projection; keep variable changes consistent with the documented UIF contracts and token responsibilities
- Figma variables map to Runtime through stable IDs, WEB syntax, and the token projection
- Brand and mode switching is built into the variable structure

### Developers

- Use generated CSS custom properties — `var(--color-text-default)`
- No hardcoded values — everything comes from tokens
- Brand and appearance context via `data-brand` and `data-mode` attributes on the root element

### Agents

- Start with `AGENTS.md` — it defines context loading order
- Follow deterministic rules in `docs/agentic/assistant-behavior-rules.md`
- Select a mode from `docs/agentic/modes/` based on the task

---

## Getting Started

### Install

```bash
npm install ui-foundations
```

### Import

```css
@import "ui-foundations/core.css";
@import "ui-foundations/ui.css";
```

### Load fonts in your application

The npm package supplies font-family roles and fallback stacks without font
binaries or automatic font loading. Load the licensed fonts for your selected
brand in an application-owned stylesheet. The existing A/B/C roles and fallback
stacks remain unchanged; unavailable faces use the declared fallbacks.

Apps that relied on automatic loading must now provide that stylesheet. The
documentation and playgrounds opt into their own local demo fonts separately.
See [Font loading ownership](docs/public-api.md#font-loading-ownership) for an
example and the migration boundary.

### Use Patterns (plain HTML)

```html
<button class="uif-button solid">Label</button>
<button class="uif-button outline">Outline</button>
<input class="uif-input" type="text" />
```

### Optional: Web Components

```js
import "ui-foundations/elements/ui-button";
```

```html
<uif-button variant="outline">Label</uif-button>
```

The light-DOM Custom Elements are the canonical convenience layer. They render
the same semantic HTML used by the CSS patterns and work across frameworks.
Consumers upgrading to v1 should follow the
[React removal migration guide](docs/migrations/react-to-web-components.md).
For the v1 macro alias and Custom Element tag changes, see the
[public API namespace migration guide](docs/migrations/public-api-namespace-v1.md).
For the Runtime-facing canonical API summary, see
[Public API Surface (v1)](docs/public-api.md).

### Documentation quickstart

If you are new to this repository, start with:

1. [Documentation map](docs/README.md)
2. [Runtime architecture overview](docs/architecture.md)
3. [Public API Surface (v1)](docs/public-api.md)
4. [Foundations overview](docs/foundations/README.md)
5. [Patterns and components entry](docs/patterns/README.md)
6. [Validation checks](docs/validation/README.md)

Terminology and source-traceability references:

- [Runtime terminology baseline](docs/terminology.md)
- [Canonical topic-source matrix](docs/canonical-reference-matrix.md)

### Apply Theming

```js
document.documentElement.dataset.brand = "a";     // "a" | "b" | "c"
document.documentElement.dataset.mode  = "light";  // "light" | "dark"
```

Explore the [docs site](https://ui-foundations.com/) or the
[vanilla starter](https://github.com/tbielich/ui-foundations-starter)
to see it in action.

---

## Patterns

CSS-only, stateless UI building blocks. No JavaScript required.

```
 ┌──────────┬──────────┬──────────┬──────────┐
 │ Button   │ Input    │ Checkbox │ Radio    │
 ├──────────┼──────────┼──────────┼──────────┤
 │ Switch   │ Tabs     │ Accordion│ Tooltip  │
 ├──────────┼──────────┼──────────┼──────────┤
 │ Badge    │ Avatar   │ Divider  │ Link     │
 ├──────────┼──────────┼──────────┼──────────┤
 │ Label    │ TextArea │ Icon     │ Select   │
 ├──────────┼──────────┼──────────┼──────────┤
 │ Form     │ FormGroup│          │          │
 └──────────┴──────────┴──────────┴──────────┘
```

Each pattern uses semantic tokens and supports theming out of the box.
See `docs/patterns/README.md` for hierarchy and status.

## Components

Runtime currently exposes component-facing behavior through light-DOM Custom
Elements in `src/elements/` (for example: `ui-button`, `ui-input`, `ui-tabs`,
`ui-tooltip`, `ui-select`).

Standalone product-component documentation is tracked through
`docs/components/README.md`, including explicit placeholder topics and status.

---

## Agent Integration

```
 ┌─────────────────────────────────────────┐
 │ AGENTS.md                               │
 │ ├── DESIGN.md                           │
 │ ├── docs/playbook.md                    │
 │ ├── docs/working-context.md             │
 │ ├── docs/ui-foundations-rules.md        │
 │ ├── docs/agentic/modes/                 │
 │ │   ├── implementation                  │
 │ │   ├── audit                           │
 │ │   ├── pattern-discovery               │
 │ │   └── token-proposal                  │
 │ └── docs/context-manifest.json          │
 └─────────────────────────────────────────┘
```

Agents operate in modes:

- **Default** → Implementation
- **Exploratory tasks** → Pattern Discovery or Token Proposal
- **Review tasks** → Audit

---

## Documentation Structure

```
 docs/
 ├── foundations/    ← Token layering, naming, foundation records
 ├── patterns/       ← Pattern hierarchy and composition guidance
 ├── components/     ← Component-facing status and entry points
 ├── agentic/        ← Agent rules, modes, workflows
 ├── validation/     ← CI pipeline, parity checks
 └── token-pipeline.md
 site/
 ├── patterns/      ← Pattern docs + playgrounds
 ├── foundations/   ← Token and principle pages
 └── examples/     ← Usage examples
```

---

## Local Development

### Build

```bash
npm run build:all       # generate tokens + build CSS
npm run docs:dev        # build + serve docs site
```

### Build Output

```
╭──────────────────────────────────────╮
│ ╻╻· │ FOUNDATIONS                    │
│ ┗┛╹ │ BUILD 0.8.1                    │
╰──────────────────────────────────────╯
█ ICONS                             [OK]
├ Entries                           0289
└ Output                   icon-names.ts
────────────────────────────────────────
█ TOKENS
├ CSS                              READY
├ JSON                             READY
├ TypeScript                       READY
└ YAML                             READY
────────────────────────────────────────
█ INTEGRITY                         [OK]
├ Missing WEB                       0000
├ Unparseable WEB                   0000
└ Duplicate vars                    0000
────────────────────────────────────────
█ DIST                              [OK]
├ Token CSS                         0008
├ Macros                           READY
└ Bundles                          READY
────────────────────────────────────────
BUILD OK · READY · 503ms
```

### Documentation deployment

The documentation uses a two-stage publication flow:

1. A non-draft pull request deploys its current revision to the shared
   [GitHub Pages pre-release](https://tbielich.github.io/ui-foundations-runtime/)
   for visual verification.
2. After approval and merge to `main`, Netlify publishes the canonical
   production site at [ui-foundations.com](https://ui-foundations.com/).

New commits replace the current Pages pre-release. Netlify Deploy Previews and
branch deploys are intentionally disabled so production remains the only
Netlify publication target.

### Figma Sync

```bash
# Option A: Manual export from Figma plugin → place files → build
npm run build:all

# Option B: Agent-assisted sync via MCP (recommended)
npm run tokens:sync
```

### Validation

```bash
npm run ci:check        # full pipeline
npm run tokens:validate # token structure
npm run dtcg:validate   # DTCG compliance
npm run rules:validate  # rule pipeline traceability
```

---

## MCP Integration

Figma integration uses the Model Context Protocol. Token exports live in
`figma/exports/` and are processed by `npm run tokens:generate`.

```
 ┌────────────────────┐     ┌───────────────────┐
 │   Figma Desktop    │────▶│  Local MCP Server │
 └────────────────────┘     └────────┬──────────┘
                                     │
                                     ▼
                            ┌───────────────────┐
                            │  figma/exports/   │
                            └───────────────────┘
```

- **Figma Desktop MCP** — local server via the Figma Desktop app (primary path)
- **figma-developer-mcp** — REST API read access (requires `FIGMA_TOKEN` in `.env`)

```json
{
  "command": "npx",
  "args": ["-y", "figma-developer-mcp", "--figma-api-key=YOUR_TOKEN", "--stdio"]
}
```

---

## Contributing

- Follow token rules — no invented tokens, no hardcoded values
- Use semantic tokens over primitives
- Validate before commit: `npm run ci:check`
- Work on feature branches

### Adding a New Pattern

Load the `#pattern-creation` steering file for the full 10-phase workflow.
Key steps: semantic HTML first, then Figma tokens (bind variables, never hardcode),
CSS pattern, Nunjucks macro, Web Component, docs page, playground, Code Connect.

---

## Release

Prepare version and changelog changes on a feature branch and merge them through
review. Create the approved tag at that merged release commit without moving any
existing tag. The existing `publish.yml` workflow runs release checks and stages
the package; a maintainer must approve the npm stage before it becomes public.
Do not run local `npm publish`.

```bash
npm run release:consistency                         # read-only public audit
# After npm approval, finalize immediately (also runs daily):
gh workflow run publish.yml --ref main -f operation=finalize
```

Finalization verifies the tag, tagged manifest/lockfile/changelog and public npm
`gitHead`, then creates the GitHub Release with those changelog notes. Reruns
preserve existing notes and tags. See
[release tracking](docs/releases/v1/release-readiness.md#release-consistency)
for staging, diagnostics and historical gaps.

---

## Tech Stack

```
 ┌────────────────┬───────────────────────────┐
 │ Tokens         │ CSS Custom Properties     │
 ├────────────────┼───────────────────────────┤
 │ Build          │ Node.js                   │
 ├────────────────┼───────────────────────────┤
 │ Docs           │ Eleventy + Nunjucks       │
 ├────────────────┼───────────────────────────┤
 │ Design         │ Figma + MCP               │
 ├────────────────┼───────────────────────────┤
 │ Patterns       │ Vanilla CSS (@layer)      │
 ├────────────────┼───────────────────────────┤
 │ Convenience    │ Light-DOM Web Components  │
 └────────────────┴───────────────────────────┘
```

---

## Roadmap

### Next

- **Calendar Component** — first functional component with state, date logic, and keyboard navigation, built on existing patterns.

### Delivered

- **GitHub Pages pre-release gate** — pull requests can be reviewed visually before merge; Netlify publishes the canonical production site after merge.
- **UIF public namespace** — the approved `uif-*` Custom Element namespace is the canonical v1 API.

---

PolyForm Noncommercial License 1.0.0
