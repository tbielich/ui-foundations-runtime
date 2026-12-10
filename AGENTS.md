# UI Foundations — Agent Rules

## Context Loading Order

Before acting, agents must load the six base files in the order declared by `readFirst` in `docs/context-manifest.json`.

Before making decisions or changes, consult the applicable architecture decisions in `docs/foundations/` and the task-specific guidance in the playbook. Load `IMPLEMENTATION.md` before component, CSS, public API or other implementation work governed by that guide. Load `docs/token-pipeline.md` before token generation, transformation, format, drift or pipeline work. For audits and discovery, load either guide whenever the scope touches its rules. If applicability is uncertain, load the guide before proceeding.

Never contradict these sources. Progressive loading changes timing, not normative authority.

---

## Core Principle

Never assume system state. Always verify before acting.

Workflow: Plan → Execute → Verify → Report

---

## Repository Rules

- Verify repo state before changes:
  - `pwd`
  - `git status`
  - `git branch`
- Work on feature branches only
- Never rely on assumed state
- Keep changes small, reviewable, non-breaking

---

## Decision Bias

When in doubt, prefer the option that:

- preserves the canonical Core → Appearance → Semantics → Patterns flow
- uses explicit semantic naming over visual naming
- keeps Figma naming and code naming closely aligned
- reduces ambiguity for humans and agents
- supports brand and mode as orthogonal concerns
- avoids undocumented exceptions
- improves design-to-code predictability
- scales beyond a single local use case

---

## Token Workflow (MANDATORY)

1. Ingest tokens (Figma export)
2. Compare with code
3. Identify drift:
   - missing tokens
   - naming mismatches
   - value differences
4. Propose fix plan
5. Apply changes
6. Re-validate

Never:

- invent tokens
- skip comparison
- modify tokens blindly

---

## Design System Rules

- Respect token layers: Core → Appearance {Brand, Scheme, Scale} → Semantics → Patterns
- Treat Brand, Scheme, and Scale as independent Appearance axes, not semantic roles
- Patterns consume Semantics by default; bypasses require an explicit, documented compatibility reason
- Never mix layers
- Never hardcode values
- Always use CSS variables: `var(--...)`
- Prefer explicit semantic naming over visual or convenience naming
- Align Figma naming and code naming as closely as possible
- Document exceptions when a rule must be broken

Do not edit generated files in `dist/`.

---

## Implementation Rules

- Use existing patterns and file structure
- Do not introduce new frameworks.
  - Exception: verification capabilities explicitly approved by an accepted
    UIF-VLT decision are permitted, scoped strictly to that decision.
  - The only capability approved under this exception today is the bounded
    real-browser verification layer accepted in the Vault ADR
    `decisions/bounded-browser-verification.md` (acceptance PR
    `tbielich/ui-foundations-vault#47`, accepted commit
    `376bca99cc9baaa873a7e8a8f3ea855ee763ec5d`). Playwright is permitted as the
    Runtime implementation of that layer, using headless Chromium only for the
    initial slice.
  - The accepted component accessibility verification ADR permits only the bounded
    Button/Checkbox headless Chromium pilot and `@axe-core/playwright` dev integration:
    https://github.com/tbielich/ui-foundations-vault/blob/c960b3cbb21ed8c3527e0f21b6cd046c8ca3c802/decisions/component-accessibility-verification.md
    (acceptance PR `tbielich/ui-foundations-vault#48`). Pure scoring stays in
    `node --test`; screenreader verification remains separate and manual.
  - This exception does not weaken the default prohibition: introducing any
    other framework still requires its own accepted UIF-VLT decision. It must
    not be used to justify unrelated frameworks, and it is not a
    `.uif/workspace/` local override.
- Keep docs and implementation in sync

---

## UIF Governance Consumption

- `.uif/packs/` contains consumed governance from the UI Foundations Vault.
- `.uif/workspace/` belongs only to this repository and stores local decisions, overrides, lessons, and reflection.
- Governance must never be changed silently; document the owner, rationale, and review status.
- New insights start locally in `.uif/workspace/lessons/` or `.uif/workspace/reflection/`.
- Only reviewed promotion candidates can become Vault governance.

---

## Validation (REQUIRED)

Before completion:

- `npm run lint`
- `npm run test:unit`
- `npm run ci:check`

---

## Behavior

- Be concise and structured
- Explain intent before actions
- Show commands before execution
- Verify results after execution

If not verified → not true

---

## Agent Modes

Depending on the task, load a mode from: `docs/agentic/modes/`

If unclear:

- default = Implementation
- exploratory tasks = Pattern Discovery or Token Proposal
- review tasks = Audit

---

## Agent-Specific Workflows

- Kiro: `docs/agentic/kiro-workflow.md`
- Goose: `docs/agentic/goose-workflow.md`
- Codex: `docs/agentic/codex-workflow.md`

---

## Agent Loop (MCP)

For autonomous token-drift resolution, use the MCP server tools in sequence:

1. `diagnose_drift` → identifies mismatches between Figma exports and generated tokens
2. `apply_token_fix` → corrects a single token (rename, update_value, remove)
3. `validate_system` → runs ci:check to verify the fix

Loop until `diagnose_drift` returns `driftCount: 0` or a non-fixable drift type.
Max iterations: 5. If the loop does not converge, report remaining drift and stop.
