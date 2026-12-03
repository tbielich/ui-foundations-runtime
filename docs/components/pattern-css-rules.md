# Pattern CSS Rules

Scope: `src/ui/patterns/`.

## CSS conventions

Follow the consumed Vault Naming Contract and [Implementation Guide](../../IMPLEMENTATION.md#component-integration-checklist), item 11, for class names and CSS layers. Bare classes are deprecated compatibility selectors, not new authoring targets.

- Use logical properties such as `inline-size` and `block-size` instead of physical dimensions where appropriate.
- Use existing tokens for colors, spacing and typography rather than hardcoded values.

## State classes

- Preserve native pseudo-classes such as `:hover`, `:active`, `:focus-visible`, `:disabled`, and `:checked`.
- Preserve corresponding documented fallback state classes (`.is-hover`, `.is-active`, `.is-focus-visible`, `.is-disabled`, `.is-checked`) for applicable playground states.

## Token ownership

Follow item 9 of the shared component integration checklist in `IMPLEMENTATION.md` for pattern-layer token ownership, canonical naming and source exports. Do not consume another pattern's tokens.

## Focus pattern

Keep focus visible, including the applicable playground fallback state. Use existing pattern focus-border and focus-ring tokens as defined by the current token projection; do not invent token names or remove the native outline without an effective replacement.

## Integration

Follow item 8 of `IMPLEMENTATION.md` for the complete integration checklist, including the import in `src/ui/index.css`.
