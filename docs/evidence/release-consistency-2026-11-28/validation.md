# Validation evidence

Validated in the dedicated `fix/release-consistency` worktree. Local verification
uses Homebrew Node 22 (`PATH=/opt/homebrew/opt/node@22/bin:$PATH`). The initial
shell Node 22.0.0 emitted an npm compatibility warning during registry/install
commands; subsequent repository checks used the supported Homebrew runtime.

| Check | Observed result |
| --- | --- |
| `npm ci` | Exit 0 |
| `npm run lint` | Exit 0; 100 JavaScript files |
| `npm run build:all` | Exit 0; generated inputs prepared for clean-checkout tests |
| `npm run test:unit` | Exit 0; 276 tests passed, including 9 release regression tests |
| `npm run ci:check` | Exit 0; 274 unit tests at start of run, 130 browser tests, 12 accessibility tests; final 276-test unit run separately passed |
| YAML parse (`js-yaml`, existing dependency) | `publish.yml` parsed successfully |
| `git diff --check` | Exit 0 |
| Live read-only release audit | Exit 0 for 1.0.0, 1.1.0 and 1.2.0 |
| Repeated live finalization | Exit 0; every action `none` |
| npm 1.2.0 tarball | SHA-1/SHA-512 verified; manifest and changelog match tag |

Logs capture executed commands' stdout/stderr. Unit orchestration tests replace
external effects; live correction/audit evidence is stored separately. The
workflow's write-capable schedule has not been run from this unmerged branch.
No npm publication or staging was performed for validation.

Full final CI output: [ci-check.log](ci-check.log). Lint: [lint.log](lint.log).
Final unit output: [unit.log](unit.log). The two additional staging/remote-tag tests
were added while the full CI run was active, then verified in the final unit run.
