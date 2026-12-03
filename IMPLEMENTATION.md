# UI Foundations — Implementation Guide

This file provides implementation details for working in this repository.

Follow `AGENTS.md` for operational rules and source priority.
Follow `docs/ui-foundations-rules.md` for the canonical governance model covering token layering, naming, brand/mode context, design-to-code parity, review criteria, and agent-readiness.
This file should add implementation detail, not redefine those rules.

---

## Project Overview

This is a token-first design system (`ui-foundations`).\
Figma is a design-authoring projection of the UIF token model. UIF-VLT owns durable architecture and contracts; UIF-RUN owns the consumable runtime projection.

Token flow: Figma Variables → JSON exports → generated CSS/TS/JSON → consumed by components

Tech stack:

- Vanilla CSS (Custom Properties + @layer)
- Node.js
- Eleventy (11ty)
- Light-DOM Web Components
- Nunjucks macros

---

## Figma MCP Integration — Implementation Flow

1. Call `get_design_context` for the target node
2. If truncated:
   - call `get_metadata`
   - then re-fetch specific nodes
3. Call `get_screenshot` and keep it as visual reference
4. Download assets (SVGs/images) from MCP response
   - use localhost URLs directly
5. Translate output into project conventions
6. Validate result against screenshot

Note: MCP output is a design reference, not final code.

This repository uses MCP as the active Figma integration path.
The Figma plugin under `figma/plugin/` is a standalone validation/export tool
loaded directly in Figma. It is not part of the site build or token pipeline, but
it is actively maintained — `scripts/generate-plugin-meta.mjs` generates its
entry file and `tests/plugin-code.test.mjs` covers its color utilities.

---

## Token Architecture

Current bounded projection: Core → Appearance {Brand, Scheme, Scale} →
Semantics → Patterns. See DESIGN.md for the canonical accepted Vault ADR. `figma/token-projection.json` maps physical Figma collections and variable
IDs onto compatible export paths; existing package subpaths remain unchanged.

- Brand: `Semantics (Brands).tokens.json` (compatibility filename)
- Scheme: `Appearance (Modes).tokens.json` (compatibility filename)
- Scale: `Typography (Fluid).tokens.json`; Min/Max compile globally to clamp()
- Roles: `Semantics (Roles).tokens.json`; export paths have a Semantics prefix
  to avoid collisions with legacy scheme paths
- Patterns: `Patterns (UI).tokens.json`; aliases consume Roles

Do not edit generated dist files. Use the ID-aware `tokens:sync` adapter;
new dump mode aliases include target IDs. Partial sync preserves explicitly
recorded code-only siblings. Alpha must survive color serialization.
The previous code-only Liquid endpoints conflicted with Figma and are retained
as historical migration evidence, not as a second live scale.

---

## Token Naming

- Canonical public pattern tokens follow the consumed Vault Naming Contract:
  `Component.variant.part.property.state` → `--uif-component-variant-part-property-state`
- All repository-owned component emitters use canonical `--uif-*` token names.
  Library-owned unprefixed component token aliases are intentionally not
  provided. Deprecated bare classes remain CSS-only compatibility selectors
  through v1.x and are not emitted by owned templates or generators.
- Appearance / Brand owns brand-specific visual identity; brand names do not belong in reusable semantic role names.
- Semantic colors use purpose/role/state paths such as `Color/Action/Surface/Hover`.
- Pattern state is the final segment. Existing Runtime states are `default`, `hover`, `active`, `focus`, and `disabled`; `active` remains the established name for the pressed interaction.
- CSS variables: kebab-case with `--`

---

## CSS Methodology

- Use CSS Custom Properties: `var(--token-name)`
- Use CSS Layers: `reset → base → tokens → context → components`

Runtime switching:

- `data-brand`
- `data-mode`

No:

- Tailwind
- CSS Modules
- styled-components

---

## Pattern Implementation

HTML patterns:

```html
<button class="uif-button solid" type="button">Label</button>
<button class="uif-button outline" type="button">Outline</button>
<input class="uif-input" type="text" />
<a class="uif-link">Link</a>
```

Legacy bare classes such as `.button`, `.input`, and `.link` are retained for
existing artifacts during migration and are reported as deprecated usage by
runtime naming checks. UIF-owned Button emitters use `.uif-button`; `.button`
is a CSS-only compatibility selector through v1.x.

Nunjucks:

```njk
{% import "macros/ui.njk" as uif %}
{{ uif.button("Label") }}
{{ uif.input(type="text") }}
```

Web Component (optional convenience layer):

```html
<uif-button variant="outline">Label</uif-button>
```

The public macro alias and Custom Element tag namespace are canonical `uif`.
The macro module path, element module filenames, JavaScript exports, and package
subpaths retain their existing names.

---

## File Locations

- CSS patterns: `src/ui/patterns/*.css`
- Web Components: `src/elements/*.js`
- Macros: `site/_includes/macros/ui.njk` (source), `dist/macros/ui.njk` (generated copy)
- Code Connect: `schemas/*.figma.ts`
- Token exports: `figma/exports/*.tokens.json`
- Generated tokens: `dist/tokens/`
- Docs: `site/`
- Rule pipeline docs: `docs/agentic/`
- Rule pipeline validation: `docs/validation/rule-pipeline.manifest.json`, `scripts/validate-rule-pipeline.mjs`

---

## Pattern Workflow

1. Update Figma token exports
2. Run: npm run build\:all
3. Add CSS pattern
4. Export pattern
5. Add or update the light-DOM Web Component (if needed)
6. Add Code Connect file
7. Add docs page

---

## Token Pipeline

Figma → exports → generate → dist → build CSS

Commands:

- npm run tokens\:sync — Figma dump → exports → generate (agent workflow)
- npm run tokens\:dump — prints Figma plugin code for MCP export
- npm run tokens\:generate — regenerate dist/ from existing exports
- npm run build\:css — build CSS bundles from generated tokens
- npm run build\:all — icons + tokens + CSS (full rebuild)
- npm run rules\:validate — check rule pipeline traceability
- npm run docs\:site — build documentation site

See `docs/token-sync-workflow.md` for the full agent-assisted sync workflow.

---

## Assets

- Icons: `src/assets/icons/`
- Use MCP-provided assets directly
- Do not add new icon packages
- No placeholders

---

## Component integration checklist

1. Always follow foundation rules in `/docs/foundations` as the source of truth.
2. Keep the canonical flow: Core → Appearance {Brand, Scheme, Scale} → Semantics → Patterns.
3. Patterns consume Semantics by default; do not reach into Appearance or Core unless an existing, documented compatibility exception requires it. Never use raw values in patterns.
4. Typography tokens never include color; text color lives in `Color.Text.*`.
5. Responsive thresholds:
   - Viewport breakpoints in `Core.Breakpoint.*`
   - Container query thresholds in `Core.Container.*`
6. Use variant-first naming: `Pattern.variant.part.property.state`.
7. Before creating a new pattern, run a boundary check:
   - Prefer composition inside an existing pattern family when behavior is mainly layout/wrapping/grouping.
   - Create a standalone pattern only if it introduces distinct semantics, API surface, or lifecycle.
   - This decision is independent from token work: new tokens alone are not sufficient reason for a standalone pattern.
   - Apply the Snowflake check: local one-off solutions stay local; shared utility can enter the system.
   - Source of truth: `docs/foundations/foundation-009-component-boundaries-and-utility.md`.
8. When creating a new pattern, always complete all integration surfaces:
   - CSS pattern in `src/ui/patterns/<pattern>.css`
   - Import in `src/ui/index.css`
   - Light-DOM Web Component in `src/elements/<element>.js`
   - Export in `src/elements/index.js` and `package.json`
   - Nunjucks macro in `site/_includes/macros/ui.njk` (source of truth; `dist/macros/ui.njk` is copied during build)
   - Playground renderer in `site/assets/playground/renderers.js` — register the render function and add it to the `renderers` map
   - Playground page in `site/patterns/<pattern>-playground.md` with `renderer: <pattern>` matching the key in the renderers map
   - Docs page in `site/patterns/<pattern>.md`
   - Code Connect file in `schemas/web-<pattern>.figma.ts`
   - Pattern card in `site/patterns/index.md`
   Missing any of these (especially the playground renderer) will cause broken pages.
9. Every new pattern must have its own pattern-layer tokens. Never reuse tokens from another pattern (e.g. do not use `--uif-input-checkbox-*` for a radio).
   - Check `dist/tokens/css/patterns-ui.tokens.css` for existing tokens.
   - If the pattern has no tokens in Figma yet, propose new public token slots following the Vault naming pattern `--uif-<pattern>-<part>-<property>-<state>` and add them to the `Patterns (UI)` collection, referencing Semantics (Roles) by default. Do not create a new direct dependency on Appearance or Core to avoid defining the semantic role.
   - All repository-owned pattern emitters use canonical `--uif-*` tokens only. Library-owned unprefixed component token aliases are not provided.
   - This keeps patterns independently adaptable across brand/mode context and avoids hidden coupling.
10. Token alias references must point to tokens that actually exist in the system.
    - Before adding a `$ref`, verify the target exists in the current Figma projection and generated `dist/tokens/css/` outputs. For Pattern aliases, prefer `Semantics (Roles)`.
    - Run `npm run tokens:generate` and check for "missing alias targets" warnings.
    - Never invent Semantic/Core token names (e.g. `Color/Fill/Muted`, `Size/Spacing/50`) — use only what the system provides.
    - If a needed Semantic token does not exist, flag it for creation in Figma first.
11. CSS class naming must follow the consumed Vault Naming Contract from `.uif/packs/governance/contracts/naming-contract.json`; runtime generates its local naming contract from that artifact.
    - Local examples such as `.uif-slider`, `.uif-radio`, and `.uif-checkbox` are examples only, not source rules.
    - Existing bare pattern classes such as `.button`, `.radio`, and `.checkbox` are deprecated CSS-only compatibility selectors through v1.x. Repository-owned emitters must produce canonical `.uif-*` classes only.
    - Never use `.ui-` or other non-Vault namespaces.
    - CSS patterns must be wrapped in `@layer components { }`.
12. Web Components are the canonical convenience layer:
    - Register and document public autonomous Custom Elements with the canonical `<uif-*>` tag namespace.
    - Use light DOM; do not attach a shadow root.
    - Extend the shared `UIElement` base and register with `define()`.
    - Render the same semantic markup and classes used by the CSS pattern.
    - Keep individual package exports and the aggregate `src/elements/index.js` export aligned.
    - Do not add framework-specific wrappers to this package.
13. Docs-only UI (code-tabs, mode toggles) must use docs-specific CSS, not pattern tokens.
    - The `.code-tabs-bar` and `.docs-header` button groups are styled in `site/assets/docs.css` with hardcoded docs colors.
    - They must not inherit brand theming from `data-brand`.

---

## Validation Checklist

- Layout matches Figma
- Typography correct
- Uses tokens (no hardcoded values)
- States implemented
- Brand/mode switching works

---

## Key References

- docs/foundations/
- docs/agentic/
- Figma file
- Docs site
