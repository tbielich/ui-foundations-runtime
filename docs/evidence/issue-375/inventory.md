# Registered Light-DOM inventory

Reviewed Runtime `f3c3dca561913d89627b034e9d76d5ccf75daa36`; base.js is registration/lifecycle only. Each row includes the full module public API and render path. Input provenance is consumer attributes/text unless explicitly authored children.

| Elements | Source | String inputs reviewed | Sink / trust classification |
|---|---|---|---|
| uif-accordion, uif-accordion-item | `src/elements/ui-accordion.js` | title | DOM text / property / attribute assignment; trusted authored children moved without HTML reparsing |
| uif-avatar | `src/elements/ui-avatar.js` | src, alt, initials, size | DOM text / property / attribute assignment |
| uif-badge | `src/elements/ui-badge.js` | variant, size, start-icon | DOM text / property / attribute assignment |
| uif-button, uif-button-group | `src/elements/ui-button.js` | variant, type, start-icon, end-icon, aria-label, orientation, justify | DOM text / property / attribute assignment |
| uif-checkbox | `src/elements/ui-checkbox.js` | label, name, value, aria-label | DOM text / property / attribute assignment |
| uif-dialog | `src/elements/ui-dialog.js` | title, description, confirm-label, cancel-label | DOM text / property / attribute assignment; trusted authored children moved without HTML reparsing |
| uif-divider | `src/elements/ui-divider.js` | orientation, variant | DOM text / property / attribute assignment |
| uif-form, uif-form-group, uif-form-field, uif-form-helper, uif-form-actions | `src/elements/ui-form.js` | title, label-position, align | DOM text / property / attribute assignment; trusted authored children moved without HTML reparsing |
| uif-icon | `src/elements/ui-icon.js` | name, src, label, folder, class | DOM text / property / attribute assignment |
| uif-illustrated-message | `src/elements/ui-illustrated-message.js` | preset, heading, description, action-label, action-href, action-variant, size, illustration-icon | DOM text / property / attribute assignment; trusted authored children moved without HTML reparsing |
| uif-inline-alert | `src/elements/ui-inline-alert.js` | variant, title, description, icon, size, action-label, action-href | Fixed template with validated enum / numeric / icon fragments; user text via DOM |
| uif-input | `src/elements/ui-input.js` | type, placeholder, value, name, min, max, step, aria-label, aria-labelledby | Fixed template with validated enum / numeric / icon fragments; user text via DOM |
| uif-field-label | `src/elements/ui-label.js` | for, start-icon | DOM text / property / attribute assignment |
| uif-link | `src/elements/ui-link.js` | href, start-icon, end-icon | DOM text / property / attribute assignment |
| uif-meter | `src/elements/ui-meter.js` | label, min, max, value, variant, size, value-text | Finite numeric bounds to native properties / CSS; enum classes; DOM text |
| uif-progress-bar | `src/elements/ui-progress-bar.js` | value, variant, size, label | Finite numeric bounds to native properties / CSS; enum classes; DOM text |
| uif-progress-circle | `src/elements/ui-progress-circle.js` | value, label, size | Fixed template with validated enum / numeric / icon fragments; user text via DOM |
| uif-radio | `src/elements/ui-radio.js` | label, name, value, aria-label | DOM text / property / attribute assignment |
| uif-select | `src/elements/ui-select.js` | placeholder, value, name, aria-label, aria-labelledby | DOM text / property / attribute assignment; trusted authored children moved without HTML reparsing |
| uif-status-light | `src/elements/ui-status-light.js` | variant, size, label | DOM text / property / attribute assignment |
| uif-switch | `src/elements/ui-switch.js` | label, name, value, aria-label | DOM text / property / attribute assignment |
| uif-tab-list, uif-tab, uif-tab-panel | `src/elements/ui-tabs.js` | orientation, aria-label, label, controls | DOM text / property / attribute assignment; trusted authored children moved without HTML reparsing |
| uif-textarea | `src/elements/ui-textarea.js` | placeholder, value, rows, name, aria-label, aria-labelledby | DOM text / property / attribute assignment |
| uif-tooltip | `src/elements/ui-tooltip.js` | text, placement, show-delay, hide-delay, tooltip-id | DOM text / property / attribute assignment; trusted authored children moved without HTML reparsing |

## Allowed values and host authorization

Text and labels are literal DOM text; attribute values do not become markup. Boolean presence retains native component semantics. Variant, orientation and size class fragments are fixed/allowlisted. Button types resolve to button/submit/reset; agent use permits button only unless the host handles submission. Icon names use bounded filename syntax; Icon folders exclude traversal and resolve relative to the module. Link allows resolved HTTP(S), mailto and tel. Icon/Avatar resources allow HTTP(S), including relative URLs. InlineAlert/IllustratedMessage retain their documented restricted prefix and # fallback. No origin allowlist is enforced by these primitives: external fetch/navigation remains host policy. Data/blob resource URLs are rejected, as explicitly accepted by the owner in issue #375. External consumer compatibility remains unknown.

Meter/ProgressBar/ProgressCircle clamp finite numeric values and generated CSS percentages; ProgressCircle uses 0–100 and sm/md/lg. Tooltip delays are nonnegative finite parsed integers, not free CSS; placement is enumerated. Form action alignment is a data attribute, not HTML/CSS execution; unknown alignment is inert. Tab orientation and referenced IDs are DOM attributes, not HTML sinks. Input accepts native types beyond documented examples: an agent catalog must restrict type. Textarea rows, native constraints, IDs, class forwarding in Icon and authored slots are trusted application API, not unrestricted model capabilities.

Authored children in ButtonGroup, Accordion, Tabs, Dialog, Tooltip, Select, Form and IllustratedMessage preserve nodes and listeners. They are trusted composition, not sanitization. Model HTML must never be parsed into these slots. Dialog events, form submission, links, classes, IDs, CSS and resource URLs require host admission and authorization. DOM safety alone does not grant these capabilities.
