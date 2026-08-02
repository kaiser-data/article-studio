# Handoff — shareable export: PDF + editable document

_Written 2026-08-02. **Implemented the same day** — this file is now the record of what was_
_built and why, not a plan. Format decided and shipped: real OOXML `.docx`, zero dependencies._

## Status: built, tested, one human check outstanding

| Piece | Where | Tests |
|---|---|---|
| Markdown → AST (parsed once) | `shared/doc-model.js` | `test/doc-model.test.js` — 25 |
| AST → HTML (PDF path) | `shared/doc-html.js` | `test/doc-html.test.js` — 18 |
| AST → OOXML + zip writer | `shared/docx.js` | `test/docx.test.js` — 29 |
| `printPdf()` / `downloadDocx()` | `app/export.js` | — |
| Buttons + script registration | `index.html`, `app/main.js` | — |

`npm test` — **188 checks pass**, no regressions in the 8 pre-existing suites.

Verified beyond the unit tests:
- `unzip -t` accepts the archive; `unzip -p` reads `word/document.xml` back intact.
- Python `zipfile` + `xml.dom.minidom`: every part well-formed, `testzip()` clean.
- macOS `textutil -convert txt` renders a real article correctly — title, meta line,
  headings, bullets, emoji, em-dashes.
- In-browser at `localhost:8765`: all three modules load in order, both buttons appear in the
  export modal, the print iframe renders (h1, `<strong>`, list items, both anchors), and the
  `.docx` bytes produced in the browser are **byte-identical** to Node's for the same article.

**Outstanding — needs a human with Word:** open the `.docx`, **edit a sentence, save, reopen**.
A file that opens but corrupts on save passes every check above. Also confirm heading and
title styling looks right; `styles.xml` is deliberately absent (see below), and if Word
renders headings flat, adding that fifth part is the fix.

### Five things the build changed from the plan

1. **`collectLinks` now filters unsafe URLs** — a hole found while implementing. The inline
   renderers correctly refuse `javascript:`, but the trailing "Links" list was still
   reprinting the URL *as text*, handing a reader something to copy that nothing would
   honour. One policy (`safeHref`, http/https/mailto only) now lives in `shared/doc-model.js`
   and both renderers plus the link list share it.
2. **Headings carry a `pStyle` AND direct run formatting** (`<w:b/>` + `<w:sz>`). Built-in
   style *definitions* live in the `styles.xml` this package omits, so a reader that does not
   synthesise them would render every heading as body text. Belt and braces.
3. **The bullet marker is its own run**, so a bold list item does not also embolden the "•".
4. **The print iframe is off-screen at `opacity:0`, not `display:none`** — a frame with no
   layout prints blank in WebKit.
5. **`doc-html.js` was not in the original build order.** Splitting HTML rendering out of the
   parse is what let the PDF and `.docx` paths share one Markdown reading.

---

_The plan and reasoning below is kept as written, since it explains why the code looks the_
_way it does._
_Codebase handoff: `HANDOFF.md`. Article/writing handoff: `HANDOFF-articles.md`._

## The ask

A download button so a draft can be **shared with friends** before it goes out:

- **PDF** — read-only, looks finished, opens anywhere.
- **DOCX / editable doc** — so they can *change the text* and send it back.

Both are pre-publication review artefacts, not publishing targets. That distinction drives
every decision below.

## What the export path looks like today (verified)

- **Modal markup** — `index.html:189-209`. A segmented control `#exportSeg` with four
  buttons (`linkedin` / `medium` / `plain` / `luma`), one `#exportOut` textarea, an
  `#exportExtra` slot, and a footer row with `#exportDownload` (hidden except for `.ics`)
  and `#exportCopy`.
- **Logic** — `app/export.js:201-272`. `openExport()` picks the default format from
  `a.platform`, `renderExport()` fills the textarea per format. `.ics` is the only existing
  *file* download and it reveals the pattern to copy: `renderExport()` sets
  `dl.style.display = "inline-block"`, the generator (`toICS()`, line 209) returns a string,
  and the click handler builds a Blob.
- **Transforms live in `shared/`, deliberately.** `app/export.js:203-208` is only thin
  aliases over `shared/platform.js` — the comment says the app, the CLI and the tests must
  not drift. **New formats belong in `shared/`, not in `app/export.js`.**
- **Zero runtime dependencies.** `package.json` has no `dependencies` block at all. A PDF
  or DOCX library would be the project's first. The plan below keeps the count at zero —
  hold that line rather than reaching for `jszip` when the zip writer gets fiddly.
- **Script load order is fixed and load-bearing** — `index.html:214-234`, all `shared/*`
  before all `app/*`. `HANDOFF.md` documents a TDZ constraint here. A new `shared/` file
  goes in that block; anything reading it must load after.
- **`npm test` enumerates every test file explicitly.** A new test file must be added to
  the `test` script in `package.json` or it silently never runs.

## Recommended approach

### PDF — browser print, no library

Build a self-contained HTML document, inject it into a hidden iframe, call
`contentWindow.print()`. The user picks "Save as PDF" in the system dialog.

Why: zero dependencies, selectable text, working hyperlinks, and print CSS gives real
control over page breaks. The cost is one extra click and no control over the default
filename. A true one-click `.pdf` blob means headless Chrome server-side (Puppeteer, ~300MB)
or a bundled PDF library — both disproportionate for sending a draft to a friend.

### Editable doc — real OOXML `.docx`, hand-rolled STORE-only zip (DECIDED)

**Decided 2026-08-02 by the user: "go best practice."** Earlier drafts of this handoff
listed three options and preferred the cheap one. That preference is withdrawn — build a
genuine `.docx`.

Why this is the best-practice answer, and why the cheap options lost:

- **`.doc` as Word-flavoured HTML** mislabels the file: the bytes are HTML, the extension and
  MIME type claim `application/msword`. Word shows a format-mismatch warning, Google Docs
  import is lossy, and the artefact is being sent to *other people* — a scary dialog on a
  draft you asked a friend to review is a real cost, not a cosmetic one.
- **`.rtf`** is honest but a dead format with weak styling, and still not what "send me a
  Word doc" means to anyone in 2026.
- **OOXML `.docx`** is the actual standard, opens clean in Word, Pages, Google Docs and
  LibreOffice, round-trips edits, and — the part that changes the calculus — **does not
  require a dependency.**

**It stays zero-dependency.** OOXML is a ZIP container, but ZIP does not require compression:
STORE (method `0`) is fully valid and Word accepts it. A STORE-only writer is ~60 lines and
no `fflate`, no `jszip`. `package.json` keeps its empty `dependencies`, which is a deliberate
property of this project (`HANDOFF.md`), not an accident.

#### Minimum viable `.docx` — the four parts

```
[Content_Types].xml            declares the part types
_rels/.rels                    root relationship -> word/document.xml
word/document.xml              the content
word/_rels/document.xml.rels   REQUIRED for hyperlinks (TargetMode="External")
```

Add `word/styles.xml` only if the default heading look is unacceptable — Word synthesises
usable defaults for `Heading1`/`Heading2` without it, and every extra part is more to keep
valid. Start with four.

#### The parts of a hand-rolled zip that actually bite

1. **Byte lengths, not string lengths.** Sizes in the local header and central directory are
   UTF-8 **byte** counts. Get this wrong and every article with an emoji or an umlaut
   produces a corrupt file that opens fine in testing on ASCII drafts. Encode once with
   `new TextEncoder()` and measure the resulting `Uint8Array`.
2. **CRC-32 per entry**, in the local header *and* the central directory, and they must
   match. ~15 lines with a lazily-built lookup table.
3. **Central directory offsets** must point at each local header's absolute byte offset;
   the EOCD record carries the directory's size and offset. Off-by-one here yields a file
   that some tools open and Word refuses.
4. **DOS date/time fields — hardcode a fixed constant, do not use `new Date()`.** Nothing
   reads them, and a real clock makes the output non-deterministic, which makes the tests
   unable to assert on bytes. This mirrors the existing determinism constraint on `toICS()`.
5. **XML escaping is not optional.** `&`, `<`, `>` in body text, plus `"` in attributes
   (hyperlink URLs). `app/export.js:3-4` has `esc`/`attr`, but those live in an app module —
   `shared/docx.js` needs its own copy; that duplication is correct, since `shared/` must
   stay loadable in Node with no app dependencies.

#### Split it so the tests are cheap

Do **not** write one `buildDocx()` that returns opaque bytes and then fight to assert on it.
Three pure functions:

- `buildDocumentXml(article)` → XML **string**. This is where all the Markdown mapping and
  all the interesting behaviour lives, and it is trivially assertable — most of
  `test/docx.test.js` targets this and nothing else.
- `buildParts(article)` → `{ "[Content_Types].xml": str, … }`. Cheap structural test.
- `zipStore(parts)` → `Uint8Array`. Tested for container correctness: signature `PK\x03\x04`,
  entry count in the EOCD, one round-trip through Node's `zlib.inflateRawSync`-free path
  (STORE means the bytes are literal — the test can slice them straight back out and compare
  to the input string, which is a genuinely strong assertion).

Word is the real acceptance test: **open the output in Word, edit a sentence, save, reopen.**
A file that opens but corrupts on save is the failure mode a byte-level unit test will miss.

#### Markdown → OOXML mapping

| Markdown | OOXML |
|---|---|
| `# …` / `## …` | `<w:p><w:pPr><w:pStyle w:val="Heading1"/>` (`Heading2`, …) |
| paragraph | `<w:p><w:r><w:t xml:space="preserve">` |
| `**bold**` | run with `<w:rPr><w:b/></w:rPr>` |
| `*italic*` | run with `<w:rPr><w:i/></w:rPr>` |
| `[text](url)` | `<w:hyperlink r:id="rIdN">` + an entry in `document.xml.rels` |
| `- item` | `<w:p>` with `ListParagraph` style, or a literal `• ` prefix |
| `:script[…]` | plain text of the inner content (see directives, below) |

`xml:space="preserve"` on every `<w:t>` — without it Word eats leading and trailing spaces
and words weld together across runs at every bold boundary.

Bullets: real numbering means a fifth part (`word/numbering.xml`) and numbering definitions.
**Use the `• ` literal prefix.** These are review drafts, not typeset documents, and the
recipient can convert to a real list in one click if they care.

### Content rules for both formats

- **Do not run `toLinkedIn()`.** It converts `**bold**` into Unicode mathematical
  alphanumerics — right for a LinkedIn textarea, wrong in a document, where it breaks font
  rendering, search and spellcheck. Documents want real markup — `<strong>` in the PDF path,
  `<w:b/>` in the `.docx` path — from the source Markdown.
- **Strip HTML comments** (`Platform.stripComments`) — the first-comment block is a
  publishing instruction, not content.
- **Do include the links.** They're only moved to a first comment because LinkedIn
  penalises them. In a PDF they're the useful part — render them as a "Links" section.
- Include title, publish date, hashtags. Never mutate anything in `articles/`.

## Resolved: there is no Markdown→HTML renderer (checked 2026-08-02)

The previous draft of this handoff asked the implementer to go looking for one. Answer:
**none exists anywhere in the project.** Verified by grepping `app/*.js` and `shared/*.js`
for `mdToHtml`, `<strong>`, `<h1>` and `markdown` — the only hits are prose in
`app/config.js` and a comment in `app/state.js`.

What looks like a "preview" is not a renderer: `renderRail()` (`app/export.js:8-32`) escapes
the platform-ready **text** and drops it inside a `<pre>`. Every transform in
`shared/platform.js` is Markdown→text (`toLinkedIn`, `toPlain`) or Markdown→Markdown
(`medium`). Nothing produces HTML.

So this feature writes the project's **first** structural Markdown parse. Keep it minimal —
headings, paragraphs, bold, italic, links, bullets, and the `:script[…]` directive, which is
everything the drafts actually use — and put it in `shared/` so it is testable in Node.

**Parse once, render twice.** The PDF path needs HTML and the `.docx` path needs OOXML. Two
independent Markdown parsers that disagree is precisely the drift `shared/platform.js` was
created to end. So:

```
shared/doc-model.js    parseBlocks(md) -> [{type:'h',level,inline}|{type:'p',inline}|{type:'li',inline}]
                       inline runs: [{text, bold?, italic?, href?}]
shared/doc-html.js     renderHtml(blocks)  -> HTML string   (PDF path)
shared/docx.js         buildDocumentXml(article) -> OOXML   (Word path)
```

The AST is the contract, and it is the cheapest thing in the feature to test exhaustively.
Both renderers become dumb walks over it.

### Directives are the subtle part

Bodies may contain `:script[…]`-style directives (`DIRECTIVE_RE`, `shared/platform.js:32`).
Two existing behaviours to choose between:

- `toLinkedIn` → `U.toStyle(content, key)`: replaces the run with Unicode mathematical
  alphanumerics.
- `dropDirectives` (`shared/platform.js:48`) → keeps the inner content as **plain text**.

**Use `dropDirectives` semantics for documents.** Same reasoning as not calling
`toLinkedIn`: Unicode-styled runs break font rendering, search and spellcheck in Word, and a
PDF can express emphasis properly with real markup. Note this means a `:script[…]` run loses
its visual styling in the doc — that is the correct trade, but call it out to the user rather
than letting them discover it.

Link extraction has a shape to copy: `toLinkedIn` pushes `{text, url}` into `links` while
replacing `[text](url)` with `text` (`shared/platform.js:57`). The doc builder wants the
opposite — keep the anchor inline **and** list the links at the end.

## Build order

TDD throughout — each step's tests before its implementation, per the project's standard.
Every new `test/*.test.js` must also be appended to the `test` script in `package.json`,
which enumerates files explicitly and will otherwise silently skip it.

1. **`shared/doc-model.js`** + `test/doc-model.test.js` — the parser and the AST. Cover:
   comments stripped (`Platform.stripComments`), heading levels, `**bold**` and `*italic*`
   runs, `[text](url)` → inline run with `href` (**not** extracted out, unlike `toLinkedIn`),
   `:script[…]` → plain inner text with no Unicode styling, bullets, blank-line paragraph
   splitting, empty body, body that is a single heading.
2. **`shared/doc-html.js`** + `test/doc-html.test.js` — AST → HTML. Assert `<strong>` rather
   than Unicode mathematical bold, escaping of `&`/`<`/`>`, `href` quoting, and the trailing
   Links section.
3. **`shared/docx.js`** + `test/docx.test.js` — `buildDocumentXml` / `buildParts` /
   `zipStore` per the split above. Include one non-ASCII fixture specifically to catch the
   byte-vs-char length bug; `articles/bilt-mobile-hackathon.md` has emoji.
4. Register all three in `index.html`'s `shared/` block (`index.html:214-221`), after
   `platform.js` — they call `Platform.stripComments`, and the load order there is
   load-bearing (`HANDOFF.md` documents the TDZ constraint).
5. **`app/export.js`** — `printPdf()` (build HTML → hidden iframe → `contentWindow.print()`)
   and `downloadDocx()` (`zipStore` bytes → Blob, mirroring the `.ics` handler at
   `app/export.js:209-223` and the `exportJson()` Blob/anchor pattern at `:35-41`). Blob type
   `application/vnd.openxmlformats-officedocument.wordprocessingml.document`.
6. **`index.html:204-207`** — add two footer buttons next to `#exportDownload` (line 205).
   Keep them visible for every format; sharing a draft is orthogonal to which platform it
   targets. Note `renderExport()` resets the footer on every render (`app/export.js:245`) —
   the new buttons must not be swept up by that reset. Give both an `id` and accessible text
   (`HANDOFF.md` tracks existing a11y debt — don't add more).
7. **Verify for real**, and do not report done before this: `npm start`, open the modal,
   print-preview the PDF, then open the `.docx` in Word — **edit a sentence, save, and
   reopen it.** A file that opens but corrupts on save passes every unit test in steps 1-3.
   Screenshot both.

## Risks

- **The zip writer is the highest-risk piece**, because its failure mode is binary and
  late: Word says "the file is corrupt" with no indication which of CRC, byte lengths or
  central-directory offsets is wrong. Mitigation: build `zipStore` against a trivial
  two-entry fixture and confirm the OS can unzip it (`unzip -t`) *before* pointing it at
  real OOXML. Debugging a bad zip through Word's error dialog is miserable.
- **Print CSS is where the time goes** on the PDF side, not the plumbing. Budget for
  page-break tuning.
- **Emoji** may render inconsistently in Word. Test with a post that actually uses them
  (`articles/bilt-mobile-hackathon.md` does) rather than a clean sample.
- **Unicode-styled runs**: the plan deliberately renders `:script[…]` as plain text, so this
  is only a risk if a *body* already contains pre-styled Unicode characters typed by hand —
  those pass straight through and will look wrong in Word. Worth one test article.
- **The hidden-iframe print** can be blocked if the app is ever opened from `file://`
  instead of the server. Test the way the app is actually launched (`npm start`, :8765).
