# delulint

Dependency-free Node 22+ Claude Code and Codex plugin that finds stale notes, plans, and agent instructions.

- `skills/delulint/`: the shared skill, verifier prompt, and `scripts/archive.mjs`.
- `hooks/`: `guard.mjs` plus Claude's `hooks.json`. Codex's hook is inline in `.codex-plugin/plugin.json`.
- `test/`: guard and archive checks.

## The loop

```bash
npm run build
npm test
```

Keep the Claude and Codex manifests at the package version. Before committing the marketplace package, run
`python ../walangstudio-marketplace/scripts/sync_delulint.py .` and compare the generated files with this source.
Publish this repository before the marketplace entry that points at it.

After changing `SKILL.md` or `verifier.md`, rerun the benchmark: `bash bench/make-fixture.sh <dir>`, run the sweep there, and score it against `bench/key.md`.

## Failure log

- Give each claim a `check:` line. Bare quotes let the verifier mark a done TODO or dropped plan TRUE because its text still exists.
- Codex skips untrusted plugin hooks silently; live-test with `codex exec --dangerously-bypass-hook-trust` in an isolated `CODEX_HOME`.
- Verifiers will run test suites unless told not to; keep the explicit ban in `verifier.md`.
