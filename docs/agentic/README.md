# Agentic Docs

## Purpose

This section explains how different agents should read, plan, validate, and act
in the repository.

## Canonical files

| File | Topic |
|---|---|
| [`IMPLEMENTATION.md`](../../IMPLEMENTATION.md#component-integration-checklist) | Shared component integration checklist |
| `assistant-behavior-rules.md` | Agent-specific behavior guidance |
| `cloud-ready-tasks.md` | When a bounded issue is eligible for workstation-independent UIF-INT execution |
| `kiro-workflow.md` | Kiro steering, specs, and workflow guidance |
| `goose-workflow.md` | Goose audit and validation workflow guidance |
| `codex-workflow.md` | Codex execution workflow guidance |
| `rule-pipeline.md` | Principles -> Patterns -> Components -> Validation -> CI |

## Supporting files

| File | Topic |
|---|---|
| `rule-pipeline-audit.md` | Audit findings, target architecture, and gap table |
| `MIGRATION.md` | Historical migration context |
| `prompts/` | Prompt templates and placeholders |
| `modes/` | Task-specific agent modes |
| `stitch/README.md` | Bounded Stitch experiments, native DESIGN.md projections, and verification |

## Who should read this

- Agents planning or executing repo work
- Engineers maintaining local agent workflows

## Optional capabilities and local workflows

- [UX writing specification](https://github.com/tbielich/ui-foundations-vault/blob/3aadf02c67d5808e700bf086400415158217340b/capabilities/ux-writing.md) — reusable Vault knowledge; local compatibility reference: `skills/ux-writing-coach.md`
- `skills/component-accessibility-audit.md` — local audit workflow and reporting contract; reusable [Vault methodology](https://github.com/tbielich/ui-foundations-vault/blob/9b06490fd8a113591439ffc847597fe5f606e852/capabilities/accessibility-evaluation.md)
- `icon-creation.md` — product-specific icon guide, usable manually or with optional assistance

The Runtime build and validation entry points are npm scripts; agent configuration is optional.
