# Article Studio — per-article folders

**Date:** 2026-08-02
**Status:** Approved (design)
**Author:** brainstormed with Claude Code

## Problem

`articles/` is a flat pile. Every draft is a sibling `.md`, every image from every
article shares one `articles/images/` directory, and research material has nowhere to
live at all. Four consequences, all confirmed with the user:

1. **Sources have no home.** Saved PDFs, screenshots, transcripts and reference links
   are kept outside the project or not at all.
2. **Images are detached from their article.** Ownership is recorded in front-matter but
   invisible on disk — `articles/images/` tells you nothing about what belongs where.
3. **The directory is unreadable in Finder.** Opening `articles/` outside the app gives
   no sense of what relates to what.
4. **It does not scale.** Ten articles is tolerable. A hundred `.md` files plus a
   thousand-image folder is not.

## Goal

One folder per article, holding the draft and everything that belongs to it.

```
articles/
  bilt-mobile-hackathon/
    article.md          front-matter + body — format unchanged
    images/             created on first image
    sources/            saved files, transcripts, PDFs — plus notes.md
    versions/           where the versioning spec's snapshots land
  index.json            collections + archive — unchanged, stays top-level
  people.json
  voice.md
```

## Non-goals (YAGNI)

- Nested collections as real directories. `index.json` keeps owning grouping;
  `shared/collections.js` hints that collection ids could become directory names, but
  an article can belong to several collections and a file cannot be in two directories.
- A structured JSON sidecar for sources. See the decision below.
- Moving `index.json`, `people.json` or `voice.md`. They are project-wide, not
  per-article.
- Re-slugging or renaming existing articles. Folder names come from the existing
  filenames verbatim.

## Decisions

### `sources/notes.md`, not `sources.json`

The user asked to store links-with-notes, saved files and raw material. A structured
sidecar would need a new API route, a new nested-sidecar code path, and registration in
`server.js`'s `OBJECT_SIDECARS` (whose omission has already caused total silent data
loss once — see the warning at the top of `shared/collections.js`).

A plain `sources/notes.md` holds links, notes and raw material in one file. It is
hand-editable, agent-editable and readable in Finder, which is one of the four stated
goals. Saved binaries sit beside it in `sources/`. If structure is wanted later,
front-matter in that same file provides it with no migration.

### `_file` stays a path to the Markdown

`_file` becomes `"bilt-mobile-hackathon/article.md"` rather than a bare filename.

This preserves the meaning of `_file` — "where the Markdown is, relative to
`articles/`" — so call sites that build `` `articles/${a._file}` `` (`app/agents.js:188`)
keep working unchanged, and `encodeURIComponent` already handles the `/` in API routes.

The alternative, making `_file` the folder name, is conceptually tidier but rewrites
every one of the ~15 call sites for no functional gain.

All derivation moves into a new pure module rather than being open-coded:

```
shared/article-path.js
  articleDir(file)      "slug/article.md"  -> "slug"
  draftPath(slug)       "slug"             -> "slug/article.md"
  assetPath(file, rel)  ("slug/article.md", "images/a.png") -> "slug/images/a.png"
  isFoldered(file)      "slug/article.md"  -> true   (migration guard)
```

### Image ownership is already authoritative — do not infer it

The original plan was to scan bodies for `articles/images/<name>` and guess ownership
from filenames. **Both premises were wrong**, established by inspecting the data:

- Bodies contain no image references. The single `![…](images/…)` hit across all
  articles is instructional text inside a TODO draft.
- Ownership is recorded explicitly in each article's `images:` front-matter array as
  `{name, path}` with `path` of the form `images/<name>`.

So migration reads ownership rather than guessing it. Better still, **the stored path
string does not change**: `images/cognost-loop.png` is already relative, and after the
move it simply resolves against the article folder instead of `articles/`. Front-matter
needs no rewriting at all.

Current state, verified: 7 entries in `articles/images/`, 5 claimed, each by exactly one
article, none shared, none missing. Orphans are `.gitkeep` and
`cognost-before-after.png`.

## Architecture

### What changes

| Area | Change |
|---|---|
| `shared/article-path.js` | **New.** Pure path derivation, the only place that knows the layout. |
| `scripts/migrate-to-folders.js` | **New.** One-time, dry-run by default, backs up first, deletes nothing. |
| `server.js:460` `safeArticleFile` | Stop flattening to `path.basename()` (line 461); containment check at line 469 does the real work. |
| `server.js:275` `handleImageUpload` | Write into `articles/<slug>/images/` instead of the shared pile. |
| `app/bridge.js:275` | New-article filename becomes `slugify(title) + "/article.md"`. |
| `app/bridge.js:361` `resolveImageSrc` | `"articles/" + im.path` must become article-folder-relative. |
| `app/bridge.js:340-352` | Folder-picker image writes need a per-article `images/` handle. |
| `app/bridge.js:104` `saveCollections` | Item-level operations instead of whole-document PUT (concurrency, below). |

### What does not change

- The `.md` format, front-matter schema, and the `images: [{name, path}]` shape.
- `index.json`'s document shape — only the item strings change.
- Every `shared/` transform: `platform.js`, `frontmatter.js`, `doc-model.js` and the
  rest never see a path.

### Security: `safeArticleFile`

Today the traversal defence is `path.basename(name)` (`server.js:461`, inside
`safeArticleFile` at line 460), which flattens
any path to its last segment. Under the new layout that would silently collapse
`slug/article.md` to `article.md` — wrong file, no error.

Replacement, in order:

1. Reject absolute paths and any segment equal to `..`.
2. Reject segments that are empty or `.`.
3. Join, `path.normalize`, then assert `startsWith(ARTICLES_DIR + path.sep)` — the check
   already present at `server.js:469`.

This is the single change in the project capable of opening a path-traversal hole, so it
gets a dedicated test suite before the cutover, not after.

## Migration

`scripts/migrate-to-folders.js`. Dry-run is the default; `--apply` executes.

1. **Guard.** If any `articles/*/article.md` already exists, refuse and exit non-zero.
   The script is not idempotent by design — it is guarded instead, so a double run
   cannot half-move anything.
2. **Backup.** Copy all of `articles/` to `articles-backup-<stamp>/` before the first
   write. Abort if the backup fails.
3. **Move drafts.** For each `articles/<slug>.md`: create `articles/<slug>/`, move the
   file to `articles/<slug>/article.md`.
4. **Move images.** For each article, for each entry in its `images:` array, move
   `articles/images/<name>` into `articles/<slug>/images/<name>`. Front-matter is not
   touched — the path string is already correct relative to the new location. An image
   claimed by two articles is *copied* to both.
5. **Leave orphans.** Anything in `articles/images/` claimed by no article stays exactly
   where it is. Never guessed at, never deleted.
6. **Rewrite `index.json`.** Item strings `<slug>.md` become `<slug>/article.md`.
   Unknown items are preserved verbatim.
7. **Report.** Print what moved, what was copied, what was left behind, and the backup
   path.

Nothing is deleted at any step. `articles/images/` survives with its orphans; the
backup is the rollback.

## Concurrency — separate, ships first

Independent of the layout and worth landing on its own, because it is a live data-loss
bug: today a stale browser tab silently reverts archive state. Observed 2026-08-02, when
an unarchive written at 15:30 was reverted at 15:31:56 by an older tab.

`saveCollections()` (`app/bridge.js:104`) PUTs the entire document, so the last writer
wins with whatever it remembers. Article `.md` files already solve this — `_mtime`,
`_conflict`, a `force` flag and 409 handling (`app/bridge.js:281-317`). The sidecar
never inherited it.

The fix is not mtime alone. **Send the operation, not the document**: `archive <file>` /
`unarchive <file>`. Item-level operations merge cleanly onto a changed file; whole-document
writes cannot. Combined with the existing 409 pattern for the retry, the failure mode
becomes structurally impossible rather than narrowly patched.

## Testing

TDD throughout, matching the project's existing pure-function suites. Every new test
file must be added to `package.json`'s `test` script, which enumerates files explicitly
and silently skips anything not listed.

- **`test/article-path.test.js`** — derivation in both directions, the `isFoldered`
  guard, and defensive cases (empty, missing extension, already-foldered input).
- **`test/migrate.test.js`** — the highest-risk piece, run against a fixture tree in
  `os.tmpdir()`. Asserts: dry-run writes zero bytes; the guard refuses an
  already-migrated tree; every claimed image lands in the right folder; a shared image is
  copied, not moved; orphans survive untouched; `index.json` items rewrite; **no file is
  ever deleted**; front-matter is byte-identical before and after.
- **`test/server-paths.test.js`** — `safeArticleFile` against `../`, `..%2f`, absolute
  paths, `slug/../../etc`, empty segments, and the legitimate `slug/article.md`.
- **Browser verification** after cutover: create an article, attach an image, reload,
  confirm the image renders from the new location and the folder-picker path works.
- All 188 existing checks stay green.

## Sequencing

1. Concurrency fix (independent, fixes a live bug)
2. `shared/article-path.js` + tests
3. `scripts/migrate-to-folders.js` + tests — still no app change
4. Server + bridge cutover, then run the migration
5. Versioning (`docs/superpowers/specs/2026-07-22-article-versioning-design.md`), whose
   snapshots then land in `<slug>/versions/` instead of the parallel `articles/.versions/`
   tree that spec currently describes

Steps 2 and 3 are inert — they add tested code that nothing calls yet, so the risky
moment is step 4 alone.

---

## Implementation record (2026-08-02)

Built and migrated the same day, on branch `feat/per-article-folders`. Seven commits,
224 checks passing (up from 188).

### What the build changed from this design

1. **A `forget` op was added.** The plan said `destroyArticle` should send `unarchive`.
   Wrong: that only clears archive membership, leaving a permanently deleted file in
   every *named* collection. `forget` drops it from all of them, and unlike the old
   `prune(known)` it merges correctly — a prune computed from a stale article list would
   delete entries for articles another tab just created.
2. **`resolveImageSrc` needed the article passed in.** It had no article in scope, and
   `im.path` is only meaningful relative to one.
3. **Image uploads key off `ArticlePath.articleDir(a._file)`, not `slugify(a.title)`.**
   A title edited after creation would otherwise write images into a folder nothing reads.
4. **`fileHandleFor` was added.** The File System Access API takes one name per call, so
   `getFileHandle`/`removeEntry` could not see into a folder at all.
5. **Delete now removes the article's folder**, images included, guarded to
   `articles/<slug>/` — never `articles/` itself. The confirm dialog says so.
6. **A shadowed local was found.** `handleAgentRun` had a local `articlePath` hiding the
   module-level function of the same name; a later read in that handler was already
   resolving to the function.
7. **The main PUT path never created the folder** — only the agent-run path did. Found by
   probing the live server after migration, not by any test.

### Verified

- Traversal: 7/7 payloads blocked, no content leak, legitimate nested and flat paths pass.
- Migration: 10 drafts moved **byte-identical**, 5 images placed with their articles,
  1 orphan left untouched, `index.json` rewritten, full backup retained.
- Live server: lists 10 foldered articles, serves images from their new locations (HTTP
  200), full create → upload → delete cycle works.

### Not verified — needs a browser

The Chrome automation was unavailable at cutover. Unverified in a real browser: the
Images tab rendering, and a clean console on load. The client computes
`articles/cognee-hackathon/images/cognost-loop.png`, which is confirmed to serve, so this
is expected to work — but it has not been *seen* working.
