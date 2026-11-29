# Runtime Component Accessibility Audit

## Purpose

Runtime-specific audit workflow and reporting contract. Reusable evaluation methodology is maintained in the [Vault capability](https://github.com/tbielich/ui-foundations-vault/blob/9b06490fd8a113591439ffc847597fe5f606e852/capabilities/accessibility-evaluation.md). This local workflow is executable by humans without AI or remote access.

## Governance references (must read first)

1. `DESIGN.md`
2. `AGENTS.md`
3. `docs/playbook.md`
4. `docs/working-context.md`
5. `docs/ui-foundations-rules.md`
6. `docs/foundations/`
7. `docs/agentic/assistant-behavior-rules.md`
8. `IMPLEMENTATION.md`

Never contradict these sources. Prefer explicit, verifiable findings over assumptions.

## Scope

Apply this skill to interactive components (e.g., Button, Link, Input, Select, Checkbox, Radio, Switch, Tabs, Accordion, Modal, Flyout, Dropdown, Tooltip, Pagination, Show More/Show Less, Tags).

Do not use this skill to implement broad fixes in the same PR. This skill is audit-first.

## Local execution

1. Scope one component and its CSS, macro, Web Component, docs and tests.
2. Inspect the implementation and record source paths and lines.
3. Run applicable existing checks: `npm run test:unit`, `npm run test:browser` and `npm run test:a11y`. Record actual results and unverified scope separately.
4. Apply the local severity and findings contract below; use the Vault methodology as optional reference.
5. Report minimal scoped fixes and follow-up tests separately from audit execution.

## Severity model

Use one of these labels:

- **blocker**
  - Breaks core accessibility behavior (e.g., no accessible name, unusable keyboard path, broken form semantics, missing focus trap in modal).
  - Should be fixed before release.

- **high**
  - Major accessibility risk with likely user impact, but possible workaround exists.
  - Prioritize immediately after blockers.

- **medium**
  - Important gap or drift that reduces accessibility quality/reliability.
  - Schedule in near-term follow-up.

- **low**
  - Minor issue, documentation gap, or optimization with limited immediate impact.
  - Track and resolve in routine improvements.

## Findings template

Use this exact structure for each finding:

- **Component:**
- **Check area:** (semantic HTML / accessible name / keyboard / focus / ARIA-state / form association / icon-only / contrast-token / tests / docs / manual SR)
- **Observed behavior:**
- **Expected behavior:**
- **Evidence:** (file paths + line refs)
- **Severity:** blocker | high | medium | low
- **Minimal fix strategy:**
- **Follow-up test need:**
- **Manual SR validation need:**

## Minimal-fix strategy

When proposing a fix:

1. Prefer native semantics over custom ARIA.
2. Change the smallest surface that safely resolves the issue.
3. Keep API compatibility unless current API is inherently inaccessible.
4. Update docs and tests in the same small PR when behavior changes.
5. Avoid cross-component refactors in accessibility fix PRs.

## Manual screen reader validation guidance

For each audited component, explicitly state whether manual SR validation is needed and why.

Recommended baseline matrix:
- VoiceOver + Safari (macOS)
- NVDA + Firefox (Windows)
- Optional: JAWS + Chrome for enterprise parity

Validate at minimum:
- role announcement
- name announcement
- state announcement
- focus order
- action feedback after interaction

## Output expectations

- Be explicit and evidence-based.
- Distinguish verified findings from assumptions.
- Keep findings actionable for small follow-up PRs.
- If not verified, mark as "not verified".
