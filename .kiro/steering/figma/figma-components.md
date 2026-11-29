---
inclusion: manual
---

# Figma Component Creation Rules

When creating or updating Figma components via the Plugin API, these rules apply.

## Workflow Order (CRITICAL)

When building a Figma component, ALWAYS follow this order:

1. **Identify Pattern tokens first** — bind component properties to their
   `Patterns (UI)` variables wherever the Pattern contract provides a slot.
2. **Create missing Pattern tokens** only when the Pattern contract needs a new
   slot. New Pattern aliases consume `Semantics (Roles)`; if the semantic role
   is missing, define that role before bypassing the layer.
3. **Build the component** with all properties bound to variables from step 1.
4. **Never create a component with hardcoded values** — not even temporarily.

This mirrors the CSS approach: `var(--token)` for everything, never raw values.

## Variant Properties

### Disabled is always a Boolean
- `Disabled` is ALWAYS a separate boolean property — never part of a State enum.
- Pattern: `State=Default|Hover|Focus|Active` + `Disabled=true|false`
- This matches the CSS pattern where `:disabled` is independent of `:hover`/`:focus`.

### State is always an Enum
- Interactive states: `Default`, `Hover`, `Active`, `Focus`
- Never include `Disabled` in the State enum.

### Text content is always a Component Property
- Every visible text element must be exposed as a Text component property.
- Property names: `Label`, `Text`, `Title`, `Placeholder` (context-dependent).
- Set via `componentSet.addComponentProperty(name, "TEXT", defaultValue)` and
  link with `textNode.componentPropertyReferences = { characters: propKey }`.

## Visual Requirements

### Shapes must maintain their geometry
- Circular components (Avatar): use `cornerRadius = size / 2` + `clipsContent = true`
  + fixed `primaryAxisSizingMode` and `counterAxisSizingMode`.
- Rounded rectangles: use explicit `cornerRadius` values.

### Auto Layout
- All components should use Auto Layout (`layoutMode`).
- Horizontal components: `layoutSizingHorizontal = "FILL"` so they stretch in containers.
- Vertical components: `layoutSizingVertical = "FILL"`.
- Fixed-size components (Avatar, Icon): use `"FIXED"` for both axes.

### Color Binding
- All fill and stroke colors must be bound to semantic variables from
  "Appearance (Modes)" collection using `figma.variables.setBoundVariableForPaint()`.
- All text fills must be bound to semantic text color variables
  (`Color/Text/Default`, `Color/Text/Disabled`, `Color/Text/Inverse`, `Color/Text/Brand`).
- Never use hardcoded colors without variable binding.

### All Properties Use Tokens
- Bind component geometry and paints to the component's `Patterns (UI)` slots.
- Pattern slots resolve through `Semantics (Roles)`, for example
  `Semantics/Shape/Corner/Control` or `Semantics/Size/Border/Default`.
- Do not bind a component directly to Brand/Scheme Appearance values for new work.
- Existing migration exceptions may remain until separately migrated.
- Never hardcode a design value when the Pattern contract provides a token slot.

## Naming Conventions

### Component Set name
- PascalCase, singular: `Button`, `TextArea`, `Accordion Item`, `Tab`

### Variant property values
- Enum values: PascalCase (`Default`, `Hover`, `Active`)
- Boolean values: lowercase (`true`, `false`)
- Size values: lowercase (`xs`, `sm`, `md`, `lg`, `xl`)

## Placement

- New components go into the Atoms section (node `2530:523` on the Components page).
- Use `targetSection.appendChild(componentSet)` to place them.
- Set `layoutSizingVertical = "HUG"` (height auto) on every component set.
- Compound/molecule components → Molecules section (node `2530:524`).
- Always position new component sets after existing ones (increment x position).
- **CRITICAL**: Always call `await figma.setCurrentPageAsync(componentsPage)` before
  creating components — `combineAsVariants` requires children and parent to be on
  the same page.

## Plugin API Pitfalls (learned from experience)

### combineAsVariants requires COMPONENT nodes
- `combineAsVariants([...], parent)` only accepts `COMPONENT` type children.
- Use `figma.createComponent()`, not `figma.createFrame()`.
- The parent frame must be on the same page as the component nodes.

### layoutSizingHorizontal requires Auto Layout parent
- `node.layoutSizingHorizontal = "FILL"` only works AFTER the node is appended
  to an Auto Layout frame.
- Pattern: `parent.appendChild(child)` → then → `child.layoutSizingHorizontal = "FILL"`.

### Component Sets with 1 variant are broken
- If you remove variants until only 1 remains, the Component Set enters an error
  state and `componentPropertyDefinitions` throws.
- To convert a Component Set to a simple Component: create a fresh
  `figma.createComponent()`, rebuild the content, delete the old set.
- Never use `combineAsVariants` for components without true variants.

### Instances are immutable
- You cannot `insertChild()` into an INSTANCE or any node inside one.
- Slots in instances are filled by the designer at usage time, not programmatically.
- For component previews, rely on the Slot's defaultContent.

### Height after resize
- After `comp.resize(width, 1)` with `primaryAxisSizingMode = "AUTO"`, the height
  may stay at 1px. Always follow with `comp.layoutSizingVertical = "HUG"` to fix.

### Variable scopes for COLOR type
- Use `variable.scopes = ["ALL_SCOPES"]` for color variables.
- Text-specific scopes like `"TEXT_CONTENT"` are invalid for COLOR type.

## After Creation

1. Add a component description (mandatory — see below)
2. Add text component properties for all visible text
3. Bind colors to semantic variables
4. Verify shapes render correctly (circular, rounded, etc.)
5. Publish to team library before registering Code Connect

## Component Description (MANDATORY)

Every component set must have a `description` set via `componentSet.description`.
The description is user-facing copy visible in the Figma asset panel and library.

Write the description using the following local product requirements (optional [Vault UX writing guidance](https://github.com/tbielich/ui-foundations-vault/blob/3aadf02c67d5808e700bf086400415158217340b/capabilities/ux-writing.md)):
- Clear, concise, helpful
- One sentence explaining what the component is and when to use it
- No jargon, no implementation details, no internal naming
- English only

Examples:
- Switch: "A toggle control for binary on/off settings."
- Badge: "A small label for status, count, or category indicators."
- Divider: "A visual separator between content sections."

Set via:
```js
componentSet.description = "A toggle control for binary on/off settings.";
```
