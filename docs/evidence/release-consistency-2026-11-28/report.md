# Runtime release consistency audit

Initial audit and corrections: 2026-11-28 UTC. Follow-up validation: 2026-11-30.
Scope: `tbielich/ui-foundations-runtime`, branch `fix/release-consistency`, based
on `02641e873bb5d6b37bcffdfe68f589a0956a0443`. PR #374 owns Button code/tests;
this change touches neither path. No merge is authorized by this audit.

## Observed facts

| Version | Peeled Git tag / npm gitHead | GitHub before | Verified correction |
| --- | --- | --- | --- |
| 1.0.0 | `e7478a616998d9fa862f53b1d980a0be087a6953` | Existing release with notes | Preserved |
| 1.1.0 | `506807d037183154b420bd9f3f90a3e95a1b6d38` | Latest; empty body | Filled from tagged changelog |
| 1.2.0 | `02641e873bb5d6b37bcffdfe68f589a0956a0443` | Missing | Created on existing tag; marked latest |

Main's package manifest, lockfile version and lockfile root package all identify
`ui-foundations@1.2.0`. The three stable tagged manifests and lockfiles agree
with their tag versions. Public npm `latest` is 1.2.0. The downloaded 1.2.0
tarball matches npm's SHA-1 and SHA-512 integrity; its package identity and
changelog match the existing tag. Full hashes, registry times and tagged metadata
are in [inventory.json](inventory.json).

The successful [1.2.0 workflow run](https://github.com/tbielich/ui-foundations-runtime/actions/runs/45886919338)
ended with `npm stage publish`; it had no GitHub Release step. npm records public
publication at 2026-11-26T20:12:00.430Z, after staging completed. Workflow success
therefore did not prove the final public release lifecycle was complete.

## Root cause

The existing pipeline implemented checks and npm staging, but no post-approval
public-registry verification, GitHub Release creation, changelog-note validation
or recurring consistency audit. GitHub Release metadata was an independent manual
step. The missing 1.2.0 release and empty 1.1.0 notes demonstrate the resulting
unchecked drift. No evidence establishes who omitted either manual step.

README and Foundation-011 also recommended local `npm publish`, contradicting the
CI staging path already used for 1.1.0/1.2.0. Those instructions are corrected.
The tagged 1.0.0 changelog contains an obsolete pre-release footer; its existing
public notes correctly omit it. A version-specific comparison exception preserves
that release text and tag. No historical changelog is rewritten.

## Historical gaps retained for review

All pre-1.0 versions lack GitHub Releases. No release intent is inferred from a
historical tag alone. The full union of tags and npm publications is captured:

- npm 0.1.0, 0.3.1 and 0.3.2 have no corresponding version tags.
- Tags 0.2.0, 0.4.0 and 0.5.0 have no corresponding public npm versions.
- npm 0.3.1 records the same gitHead as tag 0.3.0; a version-specific tag is
  absent, so exact source-version alignment is unresolved.
- Other pre-1.0 tag/npm pairs have matching gitHead and tagged manifest/lockfile
  versions. Their GitHub Release artifacts remain absent.

These are explicit historical exceptions, not repaired artifacts or a claim of
complete historical consistency. Creating tags, publishing old versions, or
inventing release notes would violate this task's preservation constraints.
Automatic reconciliation starts at stable 1.0.0 and includes future major versions.
Prerelease-channel policy is outside this bounded stable-release implementation.

## Implemented changes

The existing `publish.yml` gains audit/finalize operations and a daily finalizer.
The dependency-free checker compares the union of stable tags, npm versions,
GitHub Releases, manifest version and changelog headings. It checks package and
lock identities, immutable source commits, remote tags, public npm gitHead,
version-bound notes and latest pointers. Staging rejects already-public versions.

Finalization creates missing releases or fills empty notes only after public npm
verification; it refuses conflicting nonempty notes, drafts and prereleases.
It does not publish npm packages, approve stages, or create/move tags. Each
correction is read back. Latest is updated only after a complete successful audit.
A second finalization run made no changes: see [idempotency.log](idempotency.log).

Regression tests cover identity mismatches, unpublished npm versions, wrong
commits, note extraction, preservation, API failures, dist-tag drift and repeated
finalization. External effects are replaced in orchestration tests; the live
read-only audit separately verifies actual service state.

## Governance boundary

Loaded Runtime agent/design/playbook/implementation guidance, Foundation-011,
release-readiness docs, consumed governance pack, release workflows/scripts, and
Vault `operational/release-review.md`, `knowledge/governance/governance-pack-release-model.md`
and `governance/natural-writing.md`. The first two Vault documents are supporting
vault-release material, not normative Runtime npm lifecycle contracts. No Vault
or consumed-pack files were modified.

A provider-neutral public-release traceability invariant is proposed in the
Runtime release-tracking document for possible reviewed Vault promotion. It is
not presented as accepted canonical governance.

## Evidence and reproduction

- [Before](github-releases-before.json) and [after](github-releases-after.json)
  GitHub API snapshots preserve release bodies, IDs, tags and timestamps.
- [Correction log](correction.log), [post-correction audit](audit-after.log) and
  [refreshed audit](audit-refreshed.log) distinguish writes from read-only checks.
- Run `python3 docs/evidence/release-consistency-2026-11-28/capture-inventory.py`
  from the repo root to refresh inventory and tarball integrity evidence. It
  overwrites these snapshot files only and performs no external mutation.
- Run `npm run release:consistency` in a full tagged clone with authenticated
  `gh` for the reproducible stable-release audit. Failures name the version,
  missing artifact and required bounded action.
- Validation command results and logs are recorded in [validation.md](validation.md).

Live corrections are complete. Workflow prevention becomes active only after
review and merge. No npm version was published, no version was bumped and no
existing Git tag or commit reference was changed. No assertion is made that a
future scheduled run has already executed.
