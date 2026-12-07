# Fork state (ArcticSlayy/doop)

Last updated: 2026-12-06 (catch-up sync to `3af0795b3`, CI modernization, token trim)

## Purpose

Arctic's personal fork of [doop-design/doop](https://github.com/doop-design/doop) (AGPL-3.0). Day-to-day design work
runs on hosted Doop (`https://doop.design/mcp`); the fork is **not self-hosted** (no dev server, Docker, or heavy
local builds until Arctic OKs the RAM).

## Sync

- Synced to `doop-design/doop` `3af0795b3` (`3af0795b3f86a15d2092190b661af5c373cd1c09`).
- Prior Nov 2026 hand-ports were either landed upstream (#539 `fit_to_content`, #458, #506, #516, #278–#280, #439) or
  dropped on 2026-12-06 so the fork carries zero upstream source edits. See [`HISTORY.md`](HISTORY.md) for earlier logs.
- Automation: `.github/workflows/sync-upstream.yml` runs daily at 09:23 UTC (and via `workflow_dispatch`) using
  `.node-version` + Bun. Green runs (`install`, `typecheck`, `lint`/`format`/`doc-lint`/`knip`, `build`, `test`) push
  to `main`; red runs open/update a PR on `sync/upstream`; merge conflicts open/update one issue and exit 0.
- The fork owns `.github/workflows/`; `.github/actions/` follows upstream. No local scheduled task exists.

## CI gate & inherited workflows

1. Never merge a PR with red or pending CI (a Sol approval does not override red CI).
2. `sync-upstream.yml` pushes to `main` only when all checks pass.
3. Before merging, verify `main` is green (`gh run list -R ArcticSlayy/doop --branch main --limit 3`).

Active workflows: `CI` (`ubuntu-latest`, 4 test shards), `Sync upstream`. Disabled with `gh workflow disable`: `CLA`,
`Release Please`, `Desktop`, `iOS`. Excluded by `.github/workflows/` ownership: `android`, `publish-cli`,
`vscode-extension`. Re-check `gh workflow list -R ArcticSlayy/doop --all` after merges.

## Flaky tests

- Issue #26 (`githubApp.test.ts` `'555'` check): fixed upstream by #737 (`3f314df07`) and closed.
- Issue #12 (`canvasClipboard` / `elementPanel` browser timing flakes): `it.skip` on `canvasClipboard.browser.test.ts`
  dropped after upstream #813/#861. Rerun failed jobs (`gh run rerun <id> -R ArcticSlayy/doop --failed`) before
  treating a single browser failure as real; skip only an individual test that fails twice.

## Security

Full baseline in [`SECURITY.md`](SECURITY.md). Syncing to `3af0795b3` landed `better-auth` 1.7 (#767, fixes
GHSA-965c-763c-88jm), `concurrently` 10.0.7 (#771, fixes `shell-quote` GHSA-pqg4-j6r4-53mv), and MCP OAuth
refresh-token rotation + agent disconnect (#719). Re-run `bun audit` only on dedicated security checks.

## Token hygiene

- `.context/INDEX.md` switched from `@` auto-imports to read-on-demand links, saving ~64k tokens/session vs. upstream's
  ~257 KB `.context/` auto-import bundle (`CLAUDE.md` itself stays untouched).
- `STATE.md` compacted (~4 KB); historical logs moved to [`HISTORY.md`](HISTORY.md).
- Doop MCP exposes ~72+ tools (~14k+ schema tokens eagerly); keep deferred tool loading / tool search enabled when using
  `https://doop.design/mcp`.

## T3 integration & our improvements

Conventions live in `~/.agents/skills/doop/SKILL.md`: one canvas per project/feature (`<Project> – <Feature>`), link
posted to thread on creation, `<Screen> / <State> / v<N>` frames with `Tokens` first and `Archive` for old versions,
lite mode by default, screenshots cached under `G:\Tools\Cache\doop` (cap 200 MB) only when asked.

Ranked improvements (not started; wait for Arctic to pick one):

1. Local-first design workflow: runnable on `localhost:4300` with light memory (pglite only, Chromium on demand).
2. `get_canvas_summary` MCP tool returning frame names, sizes, and text in one compact call.
3. Frame screenshots on demand with an auto-pruned LRU cache under `G:\Tools\Cache\doop`.
4. Export presets (PNG/PDF at fixed scales per frame) in one MCP call.
5. Windows-friendly dev setup doc (`bun`, `pglite`) in `docs/agents/`.

## Touched upstream files

- `.context/INDEX.md` (removed `@` auto-imports on root docs to cut per-session token cost).
- `.github/workflows/` (fork-owned `ci.yml` on `ubuntu-latest` + `sync-upstream.yml`; upstream workflows excluded).
- Zero edits to `src/`, `server/`, `shared/`, `tests/`, or `README.md`.
