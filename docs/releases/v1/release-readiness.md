# UI Foundations v1 Release Readiness

This is the only release-tracking document that should be updated during implementation.

## Status

- Governance Baseline: frozen
- Audit Baseline: frozen in `docs/audits/v1/`
- Execution mode: implementation

## Critical path

- E1 Foundation: Governance Baseline
- E2 Foundation: Specification Lifecycle & Versioning
- E3 Runtime: Reproducible Release Pipeline
- E4 Intelligence: MCP Contract Hardening
- E6 Runtime: Accessibility Baseline

## Release-readiness dry-run (non-publishing)

A manually dispatched, read-only workflow produces revision-bound release
evidence without publishing, staging, versioning, tagging, or deploying.

- Workflow: `.github/workflows/release-readiness.yml`
  (`workflow_dispatch`, `permissions: contents: read`, no publish credentials).
- Collector: `scripts/release-evidence.mjs`
  (also runnable locally via `npm run release:evidence`).

How it works:

1. Dispatch the workflow with an explicit `ref` (branch, tag, or SHA). The job
   resolves and records the immutable checked-out source SHA. The dispatch
   input is bound to an environment variable and never interpolated into a
   shell command.
2. It runs the existing, source-fixed verification surface and records each
   command's real exit code, duration, and full stdout/stderr:
   - `npm run lint`
   - `npm run test:unit`
   - `npm run ci:check`
   - `npm run pack:check` (covers `release:check` together with `ci:check`)
   - `npm run build` and `npm run test:mcp` in `packages/mcp-server`
   The command list is fixed in `scripts/release-evidence.mjs`; there is no
   environment override that could substitute an empty or weakened set.
3. It produces a **real** tarball with `npm pack` into the evidence directory
   and records the SHA-256 computed from the tarball bytes, retaining the
   tarball alongside npm's own name/version/SHA-1/SHA-512 metadata. `npm pack`
   is local only; nothing is published.
4. It writes an evidence bundle (`summary.json`, `summary.sha256`, `report.md`,
   the retained tarball, and per-command `logs/`) and uploads it as a CI
   artifact on every run, including failures. The default output directory is a
   unique run directory **outside the repository** (under the OS temp dir; the
   workflow uses the runner temp). This keeps the measured source clean and, in
   particular, avoids the repo's `test-results/` tree, which `ci:check`
   (Playwright) clears at the start of each browser run. A user-supplied
   `--out` must be a new, non-symlinked path; existing directories are refused
   and never deleted.

Honest status (fail-closed): the overall status is `PASS` only when every
required command exits 0, the real tarball and its SHA-256 are captured, the
immutable source SHA resolves, **and** the tracked/untracked source is clean before and after verification, with the same SHA. A
failed command, a failed pack, a missing SHA, a dirty source, or an empty
command list all force `FAIL` (verified by `tests/release-evidence.test.mjs`,
which includes these negative cases). The workflow surfaces a non-`PASS` status
as a red job while still uploading the evidence.

This dry-run does not approve a final release. It produces evidence for the
"Release dry-run" gate below; remaining gates stay pending until satisfied and
signed off.

## v1 release gates

- [ ] Critical epics complete (E1, E2, E3, E4)
- [ ] Accessibility baseline complete (E6)
- [ ] No release-blocking vulnerabilities
- [ ] Release workflow dry-run evidence linked
- [ ] Spec lifecycle metadata complete for foundation specs
- [ ] MCP contracts and compatibility policy published
- [ ] Required CI checks green for release candidate
- [ ] Final sign-off recorded

## Breaking changes

- React wrapper exports (`ui-foundations/react` and
  `ui-foundations/react/*`) are removed in v1. Consumers must migrate using
  `docs/migrations/react-to-web-components.md` before upgrading.
- The canonical `uif.*` macro usage and `<uif-*>` Custom Element namespace are
  implemented under #197. Legacy `<ui-*>` registrations are removed without
  compatibility aliases; consumers must follow
  `docs/migrations/public-api-namespace-v1.md`.

## Evidence log

| Gate | Evidence | Status |
|---|---|---|
| Critical epics complete |  | Pending |
| Accessibility baseline | #309 / #311 and PRs #310 / #312 own this chain; not completed here | Pending |
| Vulnerability status |  | Pending |
| Release dry-run | `.github/workflows/release-readiness.yml` dispatch artifact (evidence written outside the checkout, uploaded as CI artifact) | Mechanism ready; run + review pending |
| Spec metadata completeness |  | Pending |
| MCP contract readiness | Runtime MCP tests/build run by the collector; cross-repository contract publication and compatibility policy remain separate gates | Pending |
| CI status |  | Pending |
| Final sign-off |  | Pending |

## Naming status

Naming migration is not repeated by this work: #145 is completed; #156 and #195
completed the CSS/token naming waves; #197 covers the public API namespace.
v1.x CSS compatibility is preserved.

## Release consistency

The existing `.github/workflows/publish.yml` owns staging and finalization.
Staging success means a package awaits maintainer approval. It does not prove
public npm publication or a GitHub Release.

- A tag push runs the existing release checks and `npm stage publish` after
  verifying the tagged manifest, both lockfile versions, checkout commit and
  changelog section. For an explicitly authorized new package stage, dispatch
  `operation=stage` with `ref=vMAJOR.MINOR.PATCH` (or `release:publish`).
- After maintainer approval, dispatch `operation=finalize` on `main`. The same
  finalizer runs daily at 07:23 UTC. It has no npm publication credentials and
  cannot approve a stage, publish a package, or create a tag.
- Dispatch `operation=audit`, or run `npm run release:consistency`, for read-only
  verification. Use a full clone with tags and authenticated `gh` access.
  No installed npm dependencies are required by the checker.
- `node scripts/release-consistency.mjs --mode finalize` is an explicit GitHub
  write operation. Use it only for an authorized release correction. Optional
  `--tag vMAJOR.MINOR.PATCH` limits version checks and does not change latest.

The checker audits the union of stable (>=1.0.0) tags, public npm versions,
GitHub Releases, current manifest version and changelog headings. Each version
must identify the same package/version in the tagged manifest and both lockfile
locations. Its public npm `gitHead` must equal the peeled tag commit. Notes must
contain the corresponding tagged changelog entry. Existing nonempty conflicting
notes, drafts and prereleases fail for manual review. The only historical
exception removes the obsolete pre-release footer in v1.0.0's tagged changelog
when comparing its already-published notes; the tag and public notes stay intact.

Finalization fills empty release bodies and creates missing public stable
releases only after checking public npm identity and remote tag identity.
Creation uses `--verify-tag`; no tags are created or changed. It reads back each
correction, verifies npm `latest`, and updates GitHub `latest` only after the full
audit succeeds. A repeated run makes no changes. Nonempty notes are preserved.

Failures name the version and missing artifact. An unpublished npm version
requires review/approval of its existing CI stage; never work around that failure
by republishing. A wrong `gitHead`, changed remote tag, inconsistent manifest or
conflicting notes requires maintainer investigation. Registry/API failures fail
the workflow and can be retried. Scheduled failures remain visible in Actions;
there is no separate alerting service. GitHub may delay scheduled runs, so use
manual finalization when immediate completion is required.

The [2026-11-28 audit](../../evidence/release-consistency-2026-11-28/report.md)
records historical pre-1.0 gaps, root causes and live corrections. Pre-1.0 versions
remain reported historical exceptions, outside automatic reconciliation. Changing
that boundary requires a reviewed inventory and release-intent decision.

Vault review found supporting vault-release guidance, not a normative Runtime
npm/GitHub lifecycle contract. This change belongs in Runtime. A possible Vault
promotion is a provider-neutral invariant: a public release must link immutable
source, publication identity and version-bound notes; staged artifacts must stay
explicitly pending. This is a proposal for review, not adopted Vault governance.
