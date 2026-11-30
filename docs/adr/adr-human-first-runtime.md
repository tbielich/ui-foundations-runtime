---
title: ADR – Human-first Runtime and Zero AI Dependency
status: proposed
type: adr
---

# ADR: Human-first Runtime and Zero AI Dependency

## Context

The Runtime is the primary UI Foundations product, distributed as the `ui-foundations` npm package. Vault, Intelligence, Studio and Connectors support the product; they are not prerequisites for consuming or maintaining it. Runtime 1.2.0 currently distributes agent-specific documentation and skills alongside implementation artifacts. Its agent entry point also requires multiple context documents.

This decision extends the Runtime/Vault documentation architecture ADR with explicit product, execution and distribution boundaries. See [delivery epic #380](https://github.com/tbielich/ui-foundations-runtime/issues/380).

## Decision

1. **Human-first:** A human developer must be able to understand, consume, modify, document, test and release Runtime without an AI agent or AI credits.
2. **Zero AI dependency:** No mandatory LLM, MCP, Intelligence, Vault service or external agent context is permitted in the normal product consumption, maintenance, verification or release path. Ordinary Node/npm dependencies and authorised publishing credentials are allowed. External canonical updates and optional integrations are separate workflows.
3. **Deterministic by default:** Prefer explicit scripts, validators, tests and CI over agentic execution for rule-based tasks. AI is useful for bounded interpretation, analysis and generation, not as a substitute for reproducible checks.
4. **Knowledge separation:** Vault owns reusable canonical specifications, governance and knowledge-oriented skills. Runtime owns its implementation, public contract and practical local documentation. Intelligence owns agent orchestration and operational cross-repository workflows. Studio supports exploration and review; Connectors support integrations.
5. **Progressive intelligence:** AI capabilities may enhance the product but must not become mandatory. A thin AGENTS.md may provide optional navigation to the same human-readable instructions.

Runtime implements canonical knowledge without redefining it. Versioned local snapshots or generated documentation are permitted where necessary for independent maintenance; their provenance and update procedure must be explicit. A network fetch of Vault or Intelligence must not be required for ordinary verification. Preserve existing token layering, semantics, accessibility requirements and approved governance contracts.

## Core and ecosystem boundary

Runtime is the primary product; Vault and Intelligence are supporting core responsibilities (knowledge and optional execution). Studio, Drawpad, E-Ink and Connectors are optional ecosystem applications, consumers or experiments, not additional core pillars. Consumers may depend on core contracts; the core must never require these consumers to build, test, release or operate. Experiments need no shared release cycle, mandatory synchronisation or blanket governance beyond the core contracts they actually consume or change.

Separate responsibilities do not require separate repositories. Retain existing repository boundaries by default; consolidate only when measured maintenance costs, actual consumers, deployment and access constraints justify it. Studio, Drawpad and E-Ink remain untouched by this initiative. Connectors may be integrated into Intelligence if a real implementation need arises; no speculative migration is authorised.

Optimise for single-maintainer viability: no new infrastructure, no mandatory cross-repository builds, one canonical owner per rule, and local-first maintenance. Assess recurring coordination costs rather than repository count. The independent benchmark supplied by the owner (Carbon and Primer monorepo patterns) is a useful counterexample to mandatory repository separation, not evidence that UIF must consolidate.

## Minimum product boundary

Keep source code, checked-in token inputs and assets, build configuration, deterministic scripts and tests, local usage and contribution documentation, public API and migration guidance, package metadata, release process, changelog and licence. Generated artifacts must be reproducible. Keep repository-local instructions only when necessary; do not equate repository contents with the npm distribution allowlist.

Classify each existing artifact as KEEP, MOVE_VAULT, MOVE_INTELLIGENCE, GENERATE or REMOVE. Generic authoring guidance belongs in Vault; agent-specific orchestration belongs in Intelligence. Repository-specific operational guidance may remain locally if necessary for humans; deterministic execution should be exposed through ordinary scripts rather than AI skills. Do not move or delete content until references, consumers and governance ownership have been checked.

## Acceptance: AI-off test

From a clean Runtime checkout, with documented standard tooling and dependencies installed, a developer without AI credits, agents, MCP, Vault or Intelligence access can:

- understand the architecture and public API;
- modify a representative token or component and update its documentation;
- build reproducible artifacts from local inputs;
- run lint, unit tests, full CI checks and package validation;
- install the packed artifact in a clean consumer and verify supported interfaces;
- prepare a release using documented non-AI commands (actual publication requires normal registry authorisation).

Record commands, results, limitations and package inventory differences. Separate external source-authoring workflows, such as optional Figma synchronisation, from the local maintenance path.

## Versioning

Runtime 2.0 is a planning candidate, not an approved release version. Internal restructuring alone does not justify a major bump. Audit the existing npm tarball, exports, documented interfaces, token and CSS contracts and downstream consumers. Removal of supported distributed artifacts or incompatible public contracts requires an explicit migration and appropriate SemVer decision. Preserve compatibility by default; do not manufacture breaking changes. No version bump is authorised by this ADR.

## Alternatives considered

- Keep all skills in Runtime: rejected as a default because it duplicates ownership and broadens product scope.
- Require live Vault or Intelligence access: rejected because it prevents independent maintenance.
- Remove all local documentation and agent guidance: rejected because it harms human usability and offline context.

## Consequences

The product becomes independently maintainable and easier to reason about; optional AI workflows remain available. Moving knowledge introduces migration and provenance work, and local snapshots need explicit refresh ownership. Changes must be incremental, reviewable and verified against existing governance and public contracts.

## Out of scope

New infrastructure, token architecture redesign, framework migration, arbitrary API removals and immediate publication.

## Related

- [Runtime/Vault documentation architecture](adr-runtime-and-vault-documentation-architecture.md)
- [GitHub Projects workflow](adr-github-projects-workflow.md)
- [Public API documentation contract](adr-public-api-documentation-contract.md)
- [Governance baseline version policy](adr-governance-baseline-version-policy.md)
