# Article Studio — Text Versioning & Rollback

**Date:** 2026-07-22
**Status:** Approved (design)
**Author:** brainstormed with Claude Code

## Problem

Article Studio edits are destructive and irreversible. Two moments lose text
with no recovery:

1. `applyAiAssistResult()` (`index.html:2305`) overwrites `title`, `summary`,
   and `body` with the agent's output — blind, no backup.
2. The agent CLI edits `articles/<slug>.md` **on disk directly**
   (`server.js:107` writes the article, the CLI then rewrites it in place),
   so the previous on-disk copy is gone before the user sees a result.

There is no way to see what an AI rewrite changed, and no way to roll back.

## Goal

Milestone-based version history for each article, with the AI-rewrite case as
the priority. The user can review what changed (word-level diff) and restore
any prior version.

## Non-goals (YAGNI)

- Branching / named variants
- Cross-article history
- Diffing two arbitrary past versions against each other
- Keystroke-level / per-autosave history

Every past version diffs against the *current draft*, which answers the real
question: "what did the AI do to my text?"

## Architecture

Three additions, each following an existing project pattern.

### `shared/diff.js` (new)

Pure word-level LCS diff. Same UMD wrapper as `shared/frontmatter.js`:

```js
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api; // Node
  else root.ArticleDiff = api;                                            // window.ArticleDiff
})(typeof self !== "undefined" ? self : this, function () { ... });
```

- No dependencies (project has none; keep it that way).
- Word-level, not line-level: article paragraphs are single long lines, so a
  line diff would report "whole paragraph changed" and be useless.
- Output: an array of `{ op: "eq"|"add"|"del", text }` segments the renderer
  turns into inline `<ins>` / `<del>` markup.
- Pure function -> unit-testable under the existing `test/` harness.

### Snapshot storage

Full-fidelity Markdown sidecars, mirroring the app's dual bridge/localStorage
pattern.

- **Path:** `articles/.versions/<slug>/<stamp>-<reason>.md`
- **Format:** written with `FM.toFrontmatter`, plus two extra keys:
  - `versionOf:` source filename
  - `versionReason:` human string (see snapshot points)
- Self-describing, greppable, diffable outside the app.
- **Bridge down:** identical records go to localStorage under
  `LS_KEY + ":versions"`, keyed by article id. History tab labels these
  "local only".

### History tab

New inspector tab beside Tips / Images / Meta / People / Agents. Lists
snapshots (newest first) with timestamp, reason, pinned marker, char delta vs
current. Each row: **Diff** (against current draft) and **Restore**. A **Pin
this version** button at the top snapshots the current draft with reason
`pinned`.

## Data flow — snapshot points

Snapshots are taken **before** any destructive write, never after. The state
you can restore is therefore always the state you had before the change.

| Moment | Hook | `versionReason` |
|---|---|---|
| Agent run | `runAiAssist()`, before POST `/api/run` | `before <task> · <engine>` |
| Apply agent result | `applyAiAssistResult()` | `before apply` |
| Platform convert | `applyPlatformReadyToDraft()` | `before LinkedIn convert` |
| Restore | before overwriting current | `before restore` |
| Manual pin | Pin button | `pinned` |

The agent-run snapshot is the critical one — it is the only point that
captures the draft before the CLI rewrites the file on disk.

## Backend API

All under the existing `localOnly` guard and the `safeArticleFile` path guard
(extended to validate version ids: `^[\w.\-]+$`, no path separators).

- `POST   /api/versions/<file>` — body `{ reason, article }`; writes a snapshot,
  returns `{ ok, id }`.
- `GET    /api/versions/<file>` — returns metadata only:
  `[{ id, ts, reason, pinned, chars }]`, newest first.
- `GET    /api/versions/<file>/<id>` — full snapshot text.
- `POST   /api/versions/<file>/<id>/pin` — body `{ pinned }`; toggles pin.
  Pin state stored as a `pinned:` key in the snapshot frontmatter (avoids a
  second marker file; the list handler already parses frontmatter).

Handlers are `async` and MUST be `await`ed in the request router (the same bug
class just fixed for `/api/run`).

## The diff gate

`applyAiAssistResult()` changes from blind overwrite to a review step:

1. When an agent result arrives, render `ArticleDiff(currentBody, resultBody)`
   inline (additions and deletions marked) in the Agents tab result area.
2. Buttons: **Apply** (snapshot `before apply`, then overwrite) / **Discard**.
3. The same renderer powers the History tab's Diff action (any version vs
   current draft).

## Retention & edge cases

- Keep the **30 most recent** snapshots per article. Pinned versions are never
  pruned and do not count toward the 30.
- **Snapshot failure never blocks the edit.** On write error: `console.error`,
  toast a non-blocking warning, proceed with the edit. A history feature that
  can stop you writing is worse than none.
- Restore replaces `title` / `summary` / `body` only — never `id` or
  `created`; `updated` is refreshed.
- Add `articles/.versions/` to `.gitignore`. (The existing `articles/*.md`
  glob is top-level only and does not cover the subdirectory, so snapshots
  would otherwise be committed.)

## Testing

`shared/diff.js` unit tests (new `test/diff.test.js`, same runner as
`test/frontmatter.test.js`):

- identical input -> all `eq`, zero changes
- pure insertion
- pure deletion
- mid-sentence replacement
- empty -> content
- content -> empty
- full ~3,000-char article round-trip (reconstruct both sides from segments)

Snapshot round-trip: write -> list -> read -> restore reproduces the original
article object (title/summary/body), tested against `FM` directly.

## Files touched

- `shared/diff.js` — new
- `test/diff.test.js` — new
- `server.js` — version API handlers + router entries (awaited)
- `index.html` — History tab, diff renderer, snapshot calls at each snapshot
  point (agent run, apply, convert, restore, pin), Pin button
- `.gitignore` — add `articles/.versions/`
- `package.json` — `test` script runs both test files
