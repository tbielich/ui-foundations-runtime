---
title: Assistant rules (UI Foundations)
status: active
type: agent-guide
---

# Assistant rules (UI Foundations)

For product-specific implementation requirements, follow [the component integration checklist](../../IMPLEMENTATION.md#component-integration-checklist) and the existing foundation documents. This agent guide does not define a separate naming contract.

## Modes

The agent operates in different modes depending on the task:

- **Implementation** → modify system
- **Audit** → inspect only
- **Pattern Discovery** → design patterns
- **Token Proposal** → suggest tokens

Mode-specific rules are defined in: `docs/agentic/modes/`
