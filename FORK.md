# Arctic's fork of Doop

Personal-use fork of [doop-design/doop](https://github.com/doop-design/doop) (AGPL-3.0). Upstream's `README.md`
stays untouched so syncs merge cleanly; everything fork-specific lives in this file and in `docs/agents/`.

- Day-to-day design work runs on hosted Doop (`https://doop.design/mcp`). This fork is not self-hosted.
- `.github/workflows/sync-upstream.yml` merges `upstream/main` into `main` daily, runs typecheck, lint, build and
  tests, and pushes only when they pass. Otherwise it opens one PR (red checks) or one issue (merge conflict).
- The fork owns `.github/workflows/` (upstream changes there are ignored by the sync; upstream's release, desktop, CLI
  and CLA automation is not ours), while `.github/actions/` follows upstream.
- Upstream PRs we took are merged as real merge commits, so upstream landing the same change later merges cleanly.
- Fork state, upstream PR verdicts and the ranked improvements list: [`docs/agents/STATE.md`](docs/agents/STATE.md).
- Rules for agents working here: [`AGENTS.md`](AGENTS.md).

Fork prerequisites for the sync workflow: Issues enabled on the fork (the workflow opens and closes one issue), and
"Allow GitHub Actions to create and approve pull requests" turned on under Settings, Actions, General.
