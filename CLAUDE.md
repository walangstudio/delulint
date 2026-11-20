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

## Failure log
