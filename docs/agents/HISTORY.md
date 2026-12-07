# Fork history (ArcticSlayy/doop)

Archived November 2026 sync logs, upstream PR triage, runner notes, and local disk hygiene from `STATE.md`.
All upstream code ports listed here were either landed upstream or dropped on the 2026-12-06 catch-up sync to
`doop-design/doop` (`3af0795b3`) so the fork carries zero upstream source edits.

## November 2026 sync log

- **2026-11-18 – 2026-11-21 catch-up:** Merged upstream through `5cf531962` (`af1d4d4`), resolving recurring
  conflicts tracked in issue #19 (`server/canvasFaces.ts`, `src/components/FrameView.tsx`, `.context/TECHSTACK.md`,
  `server/mcp.ts`, `server/resident.ts`, `server/screenshot.ts`, `server/actions.ts`, `server/componentEngine.ts`,
  `src/components/Inspector.tsx`, and test suites). Upstream #569 replaced the duplicate `<doop-use>` refusal, #557
  added component instance icons, #573 delayed browser test messages, and #458 moved the render pixel budget into
  `shared/exportScale.ts`.
- **2026-11-21 runner trial:** PR #28 trialed `instabox-medium`, which queued without an assigned runner; PR #31
  returned all six `ci.yml` jobs to `ubuntu-latest`.
- **2026-11-22 – 2026-12-06 conflict block (issue #32):** Daily `sync-upstream.yml` conflicted in 21 files where
  Nov 14–18 ports diverged from upstream refactors (#539 landed upstream as `fit_to_content`, `src/lib/frameDropRuntime.ts`
  and `server/pageShim.ts` were removed upstream, and #492/#390/#541/#277 were closed upstream). Cleared in the
  2026-12-06 catch-up sync.

## Open upstream PRs triaged (2026-11-14)

Initially picked for review: #506, #492, #459, #458, #399, #390, #280, #279, #278, #476, #462, #516.

Skipped on 2026-11-14:

| PR                 | Reason                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| 505                | Security hardening: not taken; the fork-wide review is in `SECURITY.md`, not this PR                        |
| 434                | Perf tweak: out of scope for now (439 was taken later)                                                      |
| 515                | macOS WebKit launch panic: we are on Windows                                                                |
| 514                | Sends agent signals to a third-party service (Glassray): privacy, no value to us                            |
| 509, 437, 435      | Draft PRs                                                                                                   |
| 500, 433           | 8-10k line canvas-actors rewrite for flagged hosted owners: huge, hosted-only, high risk                    |
| 465, 447           | release-please version bump PRs: upstream release bookkeeping                                               |
| 450, 449           | Low value (Run shortcut hijacks reload; proxy IP header only matters when self-hosting)                     |
| 474, 457, 456, 433 | Conflict with upstream main (upstream author's own, will be rebased there)                                  |
| 412, 339, 301, 299 | Conflict with upstream main                                                                                 |
| 166, 141           | Conflict with upstream main, stale (older than a month or unmaintained); 281 and 277 were hand-ported later |
| 436                | Conflicts with upstream main                                                                                |

## Merged into fork main (Nov 2026, prior to 2026-12-06 reset)

| Upstream PR | Our PR | Review Verdict                     | CI                | Outcome at 2026-12-06 sync               |
| ----------- | ------ | ---------------------------------- | ----------------- | ---------------------------------------- |
| 492         | #3     | approve                            | green             | Closed upstream; dropped in sync         |
| 390         | #5     | approve (our prettier fix commit)  | green after rerun | Closed upstream; dropped in sync         |
| 279         | #7     | approve                            | green             | Landed upstream                          |
| 278         | #8     | approve                            | green             | Landed upstream                          |
| 280         | #6     | approve on 2nd review (after #279) | green             | Landed upstream                          |
| (fork)      | #1     | approve on 4th round               | green             | Kept (`sync-upstream.yml`, docs)         |
| 541         | #21    | approve (subagent)                 | green             | Closed upstream; dropped in sync         |
| 277         | #22    | approve (subagent)                 | green             | Closed upstream; dropped in sync         |
| 539         | #23    | approve (subagent)                 | green             | Landed upstream (`fit_to_content`)       |
| 439         | #24    | approve (subagent)                 | green             | Landed upstream                          |
| 281         | #25    | approve (subagent)                 | green             | Open upstream; target file deleted there |

Dropped after review in Nov 2026 (closed, branches deleted):

| Upstream PR | Our PR | Why                                                                                               |
| ----------- | ------ | ------------------------------------------------------------------------------------------------- |
| 506         | #2     | Rejected twice: url() matcher still mishandles CSS escapes                                        |
| 399         | #4     | 3 blockers: concurrent recovery orphan Chromium, SIGKILL waits on close(), swallowed timeouts     |
| 476         | #9     | 2 blockers: no edit-access recheck after the awaited fetch; NaN frame width from huge SVG viewBox |
| 462         | #10    | 3 blockers: duplicate import, stale-snapshot cut, lock bypass while clipboard prompt is pending   |
| 459, 458    |        | Stacked on unmerged upstream PRs (~1.9k unrelated lines); #458 later landed upstream              |
| 516         | #11    | Rejected twice: stale ARIA values on resize/page changes; later landed upstream                   |

## Local hygiene log (2026-11-15)

- Baseline before: free RAM 7350 MB of 32464 MB; C: free 111.59 GB; G: free 1339.19 GB.
- After: free RAM 4877 MB (machine-wide, other work running; no Doop process running); C: free 110.65 GB; G: free
  1338.92 GB. `G:\Tools\Cache\doop` is 32 MB (cap 200 MB).
- Moved caches off C: `BUN_INSTALL_CACHE_DIR=G:\Tools\Cache\bun`, `PLAYWRIGHT_BROWSERS_PATH=G:\Tools\Cache\playwright`,
  `npm config set cache G:\Tools\Cache\npm`; deleted the old C: bun cache (59 MB).
- Sign-in: Codex (`codex mcp login doop`) and Claude Code (`claude mcp login doop`) authenticated; smoke test canvas
  `https://doop.design/c/3C8nB7f0d-` ("T3: smoke test").
- Paper video review (YouTube `pGhRBJZRMvk`, 2026-11-15): captions blocked (HTTP 429); description/chapters showed no
  missing Doop feature (Doop already has tokens, components, `/styleguide.md`, prototypes, and MCP).
