---
title: Foundation-011 – Branching and Release Governance
status: active
type: foundation-decision
---

# Foundation-011: Branching and Release Governance

## Purpose

Keep delivery safe and predictable by enforcing feature-branch development and protected `main` releases.

## Rules

1. Development happens on feature branches only:
   - naming: `feat/*`, `fix/*`, `chore/*`, `docs/*`
   - no direct commits to `main`

2. Merge to `main` only via pull request:
   - at least one review required
   - required status checks must pass (`lint`, `test:unit`, `ci:check`)
   - no force pushes to `main`
   - no branch deletion protection bypass

3. Releases use reviewed version and changelog changes merged to `main`:
   - prepare the manifest and lockfile version together on a feature branch;
   - create an approved `vMAJOR.MINOR.PATCH` tag at the merged release commit;
   - push that tag to trigger the existing `publish.yml` checks and npm stage;
   - a maintainer approves the stage with the required npm authentication;
   - finalization independently verifies public npm identity and creates the
     corresponding GitHub Release from the tagged changelog.
   - never move tags, republish existing versions, or run local `npm publish`.

The previous direct-publication instructions are superseded by the CI staging
gate already used for 1.1.0 and 1.2.0. `release:patch|minor|major` invoke
`npm version` locally; they do not replace reviewed release preparation or
approve publication. `release:publish` now dispatches CI staging and requires
explicit authorization for a new version. See
[release tracking](../releases/v1/release-readiness.md#release-consistency).

## Recommended GitHub Branch Protection (`main`)

- Require a pull request before merging
- Require approvals: 1+
- Dismiss stale approvals on new commits
- Require status checks:
  - `lint`
  - `test:unit`
  - `ci:check`
- Require branches to be up to date before merging
- Restrict who can push (optional, recommended for shared repos)
- Disallow force pushes
- Disallow deletions

## Implications

- Main stays releasable.
- Releases become repeatable and auditable.
- Risk of accidental or unreviewed production changes is reduced.
