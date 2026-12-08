# Changelog

## 0.1.2 - 2026-12-08

- With mememo 2.3.0 or newer, inventory lists the repo's notes with `mememo notes`, plus a grep of the memory files for notes that only mention it in their body.
- Spell out how an approved finding changes a mememo note: a note with an id is superseded and its text never passes through shell expansion; in a note without an id only the stale line is edited, so other notes in that file stay visible.

## 0.1.1 - 2026-11-20

- Give every claim a neutral `check:` line, so the verifier tests whether a TODO's work is done, a plan was dropped, or a rule is followed, not whether the text exists.
- Split compound claims and list status-less specs during inventory.
- Report claims that were wrong when written; forbid the verifier from running tests or scripts.
- Add `bench/`: a seeded repo with an answer key. Opus, Sonnet, and Codex each found 9/9 with no false positives.

## 0.1.0 - 2026-11-20

- Add the delulint skill for Claude Code and Codex: inventory, claim extraction, independent verification, report, and approved archiving.
- Add the read-only verifier prompt shared by Claude subagents and `codex exec`.
- Add `archive.mjs`, which moves approved files into `.archive/` with `git mv` and an `.ignore` file.
- Add a `PreToolUse` guard that blocks file tools, shell reads, and Codex patches inside `.archive/`.
