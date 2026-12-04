# Security Audit Report

## 1. Vulnerability Summary

Scope: all registered Light-DOM component modules, not the entire Runtime, MCP server, authored templates or deployment. Review binds to `f3c3dca561913d89627b034e9d76d5ccf75daa36`.

| Severity | Unresolved confirmed findings in scope |
|---|---:|
| Critical | 0 |
| High | 0 |
| Medium | 0 |
| Low | 0 |
| Informational | 1 |

## 2. Threat Model

Untrusted model/API content can reach text, attributes, URLs, CSS fragments and composition. An anonymous prompt source or malicious integration seeks script execution, unauthorized navigation/fetch or action execution in the consumer page. Developers and dependencies can already author executable code; that capability is outside this data-boundary review. These elements have no user/session/tenant backend or database authorization boundary.

Assets: consumer DOM, entered form data, browser origin privileges and host action authority. Host validates model payloads before creating elements. Component escaping is defense in depth. Human gates still control deployment/publication; this audit performs neither. No A2UI production integration exists in this slice.

## 3. Detailed Findings

### Finding 1: Safe DOM is not an agent authorization boundary

**Severity:** Informational  
**Affected Component:** URL-bearing elements, trusted slots and native form/dialog APIs  
**Status:** Confirmed

The [inventory](inventory.md) classifies all registered sources, provenance, contexts and allowed values. Literal data uses textContent/DOM attributes. Remaining template fragments are fixed or validated. Consumer-authored nodes retain identity. Arbitrary HTTP(S) origins, authored markup, native input types, class/ID controls and actions remain application authority. The host must deny these capabilities unless specifically admitted. This is an explicit API trust boundary, not an unresolved HTML injection finding.

Evidence: `src/elements/ui-{icon,avatar,link,input,form,dialog,illustrated-message}.js`; bounded Chromium positive/negative fixtures in `tests/browser/*safe-dom.spec.mjs`, `input-attribute-safety.spec.mjs` and `progress-circle-safety.spec.mjs`. Existing security PRs #374, #376–#379 and #397 are merged. #398 documents migration and Unreleased behavior. Owner acceptance of the stricter URL policy is recorded in #375; external consumer usage has not been proven compatible.

## 4. Attack Chains

Untrusted text → HTML interpolation → injected markup/event handlers: addressed by DOM construction and literal text assignment. Untrusted icon/variant → CSS/template escape: bounded by enums/path syntax. Agent URL → valid external HTTP(S) origin → unwanted network/navigation: requires host origin policy; protocol validation alone is insufficient. Agent markup → trusted slot → executable authored node: host must never parse model HTML as authored composition.

## 5. Secure Design Recommendations

Authentication and authorization: host-owned action allowlists; no inferred authorization from DOM validity. Prompt/context handling: external content remains data. Tool permissions: no model-to-shell/network bridge. Secrets/data: do not forward complete form state automatically. Dependencies/supply chain and CI/deployment: no new dependency, sanitizer, framework, token, deployment or release in this audit. Monitoring: preserve revision-bound rejection and verification evidence without entered personal data.

## 6. Final Review Checklist

- [x] Registered component structure, full source/public API and frontend sinks reviewed; inventory attached.
- [x] Threat model and attack chains documented.
- [x] Input/URL/icon/CSS/trusted composition boundaries classified.
- [x] Positive/negative Chromium fixtures, attribute updates and child identity checked.
- [x] Required lint/unit/ci:check passed after generating fresh-worktree build prerequisites.
- [x] Compatibility decision and unknown external usage distinguished.
- [x] Backend/authentication/database/MCP/deployment changes excluded explicitly; no whole-system certification claimed.

Validation: Node v22.0.0; npm 11.19.1 emits an engine-support warning. `npm ci` passed. Initial `npm run ci:check` failed one unit test because generated dist tokens were absent in the fresh worktree. `npm run build:all` passed, then `npm run ci:check` exited 0: 276 unit tests, 137 Chromium tests, 12 accessibility evidence tests, lint, documentation, token, asset, naming, packaging and rule checks passed. No skipped unit/browser tests. Existing migration-verification CI gating is not an acceptance claim here. Automated accessibility does not certify manual screen-reader behavior.
