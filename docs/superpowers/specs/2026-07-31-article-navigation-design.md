# Article navigation — design

_2026-07-31. Approved in brainstorming; implementation plan follows separately._

## Problem

The sidebar is a flat pipeline board: four fixed status lanes, a single-select platform
chip row, and a search box. It answers "what exists" but not "what do I publish next",
and it offers no way to clear finished or abandoned work out of sight.

Measured against the real corpus of 9 articles, it also actively misleads:

| Finding | Evidence |
|---|---|
| Cards overstate length by 37–43% | 4 TODO-carrying drafts count `<!-- -->` scaffolding toward the displayed word count. "314 words" publishes as 193. |
| A `ready` article cannot be published | `clickhouse-trigger-hackathon` exports at **4011 / 3000** characters. Nothing in the UI says so. |
| 3 articles will publish raw URLs in the body | `brm-sommerfest`, `untitled`, `brm-clubabend`. Body links suppress reach — documented in `HANDOFF-articles.md`. |
| Two different articles look identical | `brm-sommerfest.md` and `untitled.md` both carry the title "BRM Sommerfest" (292 vs 349 raw words). Same card, different content. |
| 7 of 9 articles are untouched ≥7 days | One at 34 days. No signal anywhere. |

The first three share one root cause: **measurement against raw Markdown instead of
exported text.** This is the same defect already fixed in the editor counter and the
Guidance-tab length gate (`ce5dbf8`); the remaining instances are the `no links in body`
gate and the sidebar word count. Filters built on raw measurement would inherit the lie,
so those fixes are in scope here rather than deferred.

## Goals

1. Answer "what do I finish next" without reading every card.
2. Filter by several categories at once, each a row of toggles, multi-select.
3. Mark the conditions that actually occur often, so problems are recognisable at a glance.
4. Archive and delete safely, in a folder that is gitignored and has no backups.
5. Lay groundwork for real folders later without moving any file now.

## Non-goals

Physical folder migration, a command palette, zen mode, drag-to-reorder, and bulk
multi-select operations. Collections are declared in JSON now and become directories in a
later pass.

---

## Architecture

Five units. The four `shared/` modules are pure and Node-testable; only `app/sidebar.js`
touches the DOM.

| Unit | Owns | Depends on |
|---|---|---|
| `shared/checklist.js` *(moved out of `app/render.js`)* | Pre-publish gate definitions per platform | `shared/platform.js` |
| `shared/facets.js` *(new)* | Derived article properties: blocked, todo, stale, postable, duplicate | checklist, platform |
| `shared/ranking.js` *(new)* | Focus bucket assignment and within-bucket order | facets, checklist |
| `shared/collections.js` *(new)* | `index.json` schema, membership, archive, orphan pruning | — |
| `app/sidebar.js` *(new)* | Tab shell, filter rows, card rendering, lane grouping | all of the above |

**Why the checklist moves.** Ranking and the `NEEDS WORK` facets both need "how nearly
done is this", which the gates already answer. Leaving the definitions inside
`app/render.js` would force either duplication or an untestable ranking. Moving them
gives the inspector, the facets and the ranking one definition. `app/render.js` is ~500
lines and shedding the sidebar keeps it focused.

**Load order** (`index.html`), extending the existing chain:

```
frontmatter → unicode → platform → checklist → facets → ranking → collections
→ config → state → bridge → articles → render → sidebar → toolbar → agents → export → main
```

`app/main.js` stays last. Each `shared/` module uses the existing UMD wrapper.

---

## `articles/index.json`

```json
{
  "version": 1,
  "collections": [
    { "id": "hackathons", "label": "Hackathons",
      "items": ["cognee-hackathon.md", "clickhouse-trigger-hackathon.md"] },
    { "id": "_archive", "label": "Archive",
      "items": ["brm-sommerfest.md"] }
  ]
}
```

Keyed on **filename**, which is stable: `writeArticleFile` assigns `_file` once and reuses
it, so retitling an article never orphans its entry.

**Division of truth.** Front-matter owns everything intrinsic to one article — title,
status, platform, publishDate, tags, images. `index.json` owns only what an article cannot
know about itself: which groups it belongs to and in what order. The two can therefore
never disagree. This is deliberate: `shared/frontmatter.js` exists precisely to stop the
app and agents drifting, and a JSON mirroring per-article state would reintroduce that.

`_archive` is a reserved collection id, not a separate mechanism. Archiving is collection
membership, so un-archiving is one removal and nothing can be stranded.

**Error handling.**

- File absent → `{ version: 1, collections: [] }`. Normal first run, not an error.
- Malformed JSON → same default, plus a toast naming the file. Never throws, never
  overwrites the damaged file automatically.
- Entry naming a file that no longer exists → ignored on read, dropped on next write.
- Article with no `_file` (never saved to disk) → archiving saves it first, then archives.
- Unknown `version` → load collections anyway; the shape is additive.

**Server.** More than a whitelist entry. Both sidecar paths currently coerce JSON to an
**array**:

```js
readJsonSidecar()  → Array.isArray(value) ? value : fallback      // server.js:476
handleMetaFile()   → Array.isArray(payload.value) ? payload.value : []   // server.js:268
```

Sending `{version, collections}` through that endpoint writes `[]` to disk — silent total
loss of the index. Three changes, all in `server.js`:

1. Add `"index.json"` to the `allowed` set (`:262`).
2. Introduce `OBJECT_SIDECARS = new Set(["index.json"])`; for those names, read and write
   preserve a plain object and fall back rather than coercing to `[]`.
3. Return `collections: readJsonSidecar("index.json", {version:1, collections:[]})` in the
   `/api/articles` payload, and consume it in `importFromBackendData`.

The existing safety property is preserved: an unrecognised shape is never written to disk.

---

## Facets

Every facet is computed from the **exported** text via `Platform.measure` /
`Platform.platformReady`, never from raw Markdown.

| Facet | Definition | Count today |
|---|---|---|
| `blocked` | `measure(a).over` **or** exported text still contains `https?://` | 4 |
| `todo` | Raw body contains an HTML comment whose text matches `/TODO/i` | 4 |
| `stale` | `updated` **calendar date** ≥ `STALE_DAYS` (7) days before today, and status is not `posted` | 7 |
| `postable` | Every gate for the article's platform passes **and** `todo` is false | 2 |
| `duplicate` | Another non-archived article has the same trimmed, case-folded title | 2 |

Notes on two of these:

**`blocked` deliberately merges two conditions** — over the character limit, and a URL that
survives into the body. Both mean "cannot publish as-is", and separating them would spend a
chip on a distinction you'd act on identically.

**`blocked` tests the export, which is what makes it honest.** `clickhouse-trigger-hackathon`
contains two URLs inside `<!-- -->`; they are stripped before publishing, so it is *not*
link-blocked — though it is blocked on length. The current `no links in body` gate tests the
raw body and flags it anyway — a false positive. Of the 4 articles that gate flags, only 3
have a real link problem.

**`postable` excludes `todo` deliberately.** Gates alone say five articles are postable,
because HTML comments are stripped on export and so pass every gate. But three of those
still carry `TODO:` in their own titles. "Postable" has to mean "I could genuinely post
this now", so unfinished scaffolding disqualifies it. That takes the count from 5 to 2.

**`stale` compares calendar dates, not timestamps.** `floor(todayDate − updatedDate)` in
whole days, both normalised to local midnight. Using raw timestamps makes an article
flip to stale partway through the day depending on when it was last saved — a boundary
that shifts under you. `STALE_DAYS = 7` is a named constant in `shared/facets.js`.

### Gate fix in scope

`CHECKLISTS.linkedin.links` changes from testing `a.body` to testing
`Platform.platformReady(a).text`. This corrects both the Guidance tab and the `blocked`
facet. `hook`, `hashtags` and `alt` keep their current definitions.

---

## Tabs

Three tabs, dividing by intent rather than status.

### Focus

Answers "what do I finish next". Excludes `posted` and archived articles entirely, and
ignores the filter rows — a filter silently hiding an overdue article would defeat the
tab's purpose.

Buckets, in order:

```
⚠ OVERDUE          publishDate < today, status ≠ posted
▸ NEXT 7 DAYS      today ≤ publishDate ≤ today+7
▸ READY, NO DATE   status = ready, no publishDate
▸ IN PROGRESS      status = drafting, no publishDate
▸ N ideas          collapsed count row, expandable
```

Within `IN PROGRESS`, order by gates passed descending (most nearly finished first), then
by `updated` descending as the tiebreak. Within date buckets, order by `publishDate`
ascending, then title.

Boundary rules made explicit: `publishDate === today` is **NEXT 7 DAYS**, not overdue.
A `posted` article with a past date is not overdue. An article that is both `ready` and
dated appears only in its date bucket.

Each card shows what blocks it, drawn from the failing gates: `needs: publish date, 2 gates`.

### All

Every non-archived article. Status lanes remain the grouping, so the pipeline metaphor
survives; the filter rows narrow which lanes appear. Filtering to `[Ready]` shows one lane.

### Archive

Collection `_archive`. Filters apply here too. This is the only place permanent deletion
is offered.

---

## Filter rows

One row per category, chips multi-select. **Within a row: OR. Across rows: AND.** Stated
once in the UI as a one-line hint under the panel header.

```
┌─────────────────────────────┐
│ 🔍 Search articles…         │
├─────────────────────────────┤
│ Filters              3 ▾    │
│ within a row: any · across: all
│ ─────────────────────────── │
│ STATUS                      │
│ [Idea 2] [Drafting 5]       │
│ [Ready 2] [Posted 0]        │
│                             │
│ WHEN                        │
│ [Overdue 0] [Next 7d 1]     │
│ [Later 0] [No date 8]       │
│                             │
│ NEEDS WORK                  │
│ [⛔ Blocked 4] [⚠ TODO 4]   │
│ [💤 Stale 7] [✓ Postable 2] │
│                             │
│         [Clear all]         │
└─────────────────────────────┘
```

**Every chip carries a live count**, recomputed against the other active filters. Zero-count
chips render dimmed and are not clickable — you can see you have nothing on Medium without
clicking anything. This is what keeps a dense panel simple.

**Adaptive rows.** A row renders only when it can discriminate:

- `PLATFORM` — only when ≥2 distinct platforms exist across non-archived articles. All 9
  articles are LinkedIn today, so it stays hidden; showing it would mean one live chip and
  four dead ones.
- `COLLECTION` — only when `index.json` defines at least one non-`_archive` collection.

Search composes with filters as an additional AND term.

**Persistence.** Active filters are in-memory only and reset on reload, so a filter set
last night can never hide this morning's work. The panel's folded/unfolded state persists
in `localStorage`. Whenever any filter is active the header shows the count and a Clear
control, so an active filter is never invisible.

---

## Card markers

At most **one severity badge per card**, highest precedence wins, so cards stay scannable.
The scheduled-date chip is separate and may appear alongside.

| Precedence | Badge | Shown when |
|---|---|---|
| 1 | `⛔ 4011/3000` or `⛔ 3 links` | `blocked` — the specific cause is named |
| 2 | `⚠ TODO` | `todo` |
| 3 | `💤 12d` | `stale`, with actual age |
| 4 | `✓` | `postable` |

`⧉ dupe title` is orthogonal and renders in addition when `duplicate` is true.

Word counts on cards become **exported** words, matching what actually publishes.

Word counts below are exported words, taken from the real corpus:

```
● IDEAS                                    2
  BRM Sommerfest          288w   ⛔ 3 links  ⧉ dupe title
  BRM Sommerfest          340w   ⛔ 3 links  ⧉ dupe title
● READY                                    2
  ClickHouse Hackathon    574w   ⛔ 4011/3000
  Cognee Company Brain    467w   📅 Tue 4 Aug  ✓
```

Both duplicates are blocked *and* duplicated, so both badges show — severity precedence
governs only the single severity badge, and `⧉` is additional.

---

## Archive and delete

`articles/` is gitignored, has no backups, and today's delete is `fs.unlinkSync` behind a
single confirm. Two deliberate steps are introduced before anything becomes unrecoverable.

**On an active article**, 🗑 archives: adds the filename to `_archive`, writes `index.json`,
shows `Archived. [Undo]`. Undo removes the entry. No file is touched on disk.

**Inside Archive**, 🗑 deletes permanently, confirming by name and stating that the `.md` is
removed from disk and no backups exist. This calls the existing `deleteArticleFile` path,
then prunes the `index.json` entry.

The editor's 🗑 button follows the same rule as the card's, determined by whether the open
article is archived.

---

## Testing

`test/checklist.test.js` — each gate against fixtures, including the corrected `links` gate
proving a URL inside `<!-- -->` does **not** fail it while a bare URL does.

`test/facets.test.js` — each facet, with the awkward cases: over-limit *and* linked (one
badge, not two), stale-but-posted (not stale), duplicate titles differing only by case and
trailing space, an article with no `updated` field.

`test/ranking.test.js` — bucket assignment and within-bucket order, including
`publishDate === today` landing in NEXT 7 DAYS, a posted article with a past date not being
overdue, and gate-score ties falling back to `updated`.

`test/collections.test.js` — round-trip, archive/unarchive, orphan pruning, malformed JSON
returning the default without throwing, and unknown `version` still loading.

A regression fixture derived from the real corpus asserts the counts this document claims —
**blocked 4, todo 4, stale 7, postable 2, duplicate 2** — against a frozen snapshot of the
9 articles, with `today` injected as `2026-07-31` so the stale count cannot drift with the
wall clock. If a definition changes, that test fails with a number this spec can be
checked against.

These five numbers were verified against the live corpus while writing this spec; three
earlier draft values were wrong and were corrected from measurement, which is why the
fixture exists.

Browser verification follows the established loop: reload against the live backend on
`:8765`, confirm the console is empty, and exercise archive → undo → permanent delete on a
throwaway probe article, never on real content.

---

## Risks

**`articles/` is unrecoverable.** Every task that writes there probes with throwaway
articles, and `articles/` is backed up to the scratchpad before any browser test that can
write.

**Sidebar rewrite is broad.** `renderLanes` is replaced wholesale. Mitigated by extracting
to `app/sidebar.js` rather than editing in place, so the diff is a move plus new code, and
by the existing DOM-contract boot harness that catches missing element references.

**Facet counts depend on `Platform.measure`.** If the export pipeline changes, facet counts
move. The regression fixture makes that visible rather than silent.
