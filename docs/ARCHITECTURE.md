# Article Studio — architecture & layout

A dependency-free static app (`index.html` + `styles.css` + `app/*.js`) served by a
tiny Node backend (`server.js`). No build step: the browser loads plain classic
`<script>` tags in a fixed order.

## Front-end module map

`index.html` loads these in order — **order matters**, because they share one global
scope and `main.js` wires everything on load, so it must come last:

| File | Responsibility |
|------|----------------|
| `shared/frontmatter.js` | YAML front-matter ↔ article serialization (shared with `server.js`) |
| `shared/unicode.js` | Unicode style alphabets + hole substitutions; `toStyle`/`fromStyle`/`normalizeToMarkdown` |
| `shared/platform.js` | Markdown → platform transforms, style directives, `measure()` (shared with `scripts/`) |
| `shared/checklist.js` | Pre-publish gates, shared by the Guidance tab, facets and ranking |
| `shared/facets.js` | Derived properties: blocked / todo / stale / postable / duplicate |
| `shared/ranking.js` | Focus bucket assignment and order |
| `shared/collections.js` | `articles/index.json` — grouping, order, archive membership |
| `shared/layout-state.js` | Panel layout: intent vs. effective, clamping, responsive breakpoints |
| `app/config.js` | Platform definitions, statuses, built-in writing skills |
| `app/state.js` | In-memory state, `localStorage`, IndexedDB image blobs, image compression |
| `app/layout.js` | Panel toggles, drag handles, layout persistence, collapsed sidebar rail |
| `app/bridge.js` | Backend + File System Access bridges; article/image/sidecar file I/O; import |
| `app/articles.js` | Article CRUD, templates, repurpose (linked variants), conflict banner |
| `app/render.js` | Editor shell, inspector, checklist, variants, people directory |
| `app/sidebar.js` | Tabs (Focus / All / Archive), filter rows, lanes, card rendering |
| `app/toolbar.js` | Format toolbar: selection wrapping, alphabet picker, glyph palette |
| `app/agents.js` | Agent handoff (Codex/Claude/Grok), voice guide, writing skills, AI-assist, images |
| `app/export.js` | `esc`/`attr`, **live publish rail**, calendar, export modal (transforms live in `shared/platform.js`) |
| `app/main.js` | Event wiring + boot sequence (**loads last**) |

Load order:

```
frontmatter → unicode → platform → checklist → facets → ranking → collections → layout-state
→ config → state → layout → bridge → articles → render → sidebar → toolbar → agents → export → main
```

`shared/unicode.js` MUST load before `shared/platform.js` — the latter reads
`window.Unicode` at load time. `checklist → facets → ranking` is likewise fixed:
facets need the gates for `postable`, and ranking orders by gate score.
`app/layout.js` MUST precede every file that reads `railOpen`, `inspTab` or
`activeTab` — it declares them, and a `let` read before its declaration runs is
a TDZ throw, not `undefined`.

To re-split or move code, keep this load order and remember every function lives in
one shared global namespace (no imports/exports).

## UI model

- **Focus mode (default):** two columns — article lanes · editor + **live publish rail**.
  The rail shows exactly what you'll paste for the current platform (Unicode for
  LinkedIn, clean Markdown for Medium…). Toggle it with the `◫` button or `⌘.`.
- **Panel layout is yours and it persists.** `◧`/`⌘\` sidebar, `◫`/`⌘.` rail,
  `⋯`/`⌘/` inspector; drag any divider to resize, double-click it to reset.
  Everything is stored under `articleStudio.layout`.
  What you choose is *intent*; what renders is *effective* = intent resolved
  against the window width (`shared/layout-state.js`). Narrow windows may only
  collapse, never open, and never write back — so widening restores exactly what
  you had. Collapsed, the sidebar becomes a 36px icon rail with live counts that
  peeks on hover after 250ms.
- **One header band.** Title + save state + budget meter on top, platform/status
  and the icon actions below. Each column then owns a head bar — the write column's
  holds the format toolbar, the rail's holds Copy and Publish.
- **Styling is resolved at export, never stored.** The toolbar writes Markdown
  (`**bold**`, `:script[…]`); `shared/platform.js` converts it to Unicode glyphs
  only on the way out. That's what keeps drafts editable by agents — `𝗯𝘂𝗶𝗹𝘁`
  never matches `built`. Pasted styled text is normalized back to Markdown on input.
- **Details (`⋯ Details`):** reveals the inspector as a third column — Guidance,
  Images, Meta, People, Agents. `✨ Agent` jumps straight to the Agents tab.
- **Everything edits in place.** The voice guide and writing skills are collapsible
  sections at the foot of the **Agents** tab; creating a cross-platform variant is a
  picker inside the **Meta** tab. None of the three is a modal. Only four modals
  remain: studio menu, calendar, template picker, and export.
- **Connection chip** (top bar): click to connect when disconnected, or reload from
  disk (pull in agent edits) when connected.

## `articles/` folder — constraints the app imposes

The layout is not free-form; `server.js` dictates it:

- **Articles must be flat `.md` files** directly in `articles/`. The listing endpoint
  (`readdirSync(ARTICLES_DIR)`) is **non-recursive** — files in subfolders won't appear.
- **Images live in `articles/images/`.** The upload endpoint writes there; articles
  reference them as relative paths (`images/foo.png`) in front-matter `images:`.
- **Sidecars stay in `articles/`.** Only `people.json`, `tagsets.json`,
  `writing-skills.json`, `index.json` and `voice.md` are whitelisted for read/write there.
- **`index.json` is an object sidecar.** Unlike the other sidecars it is
  `{version, collections}`, not an array. `server.js` keeps object shape for names in
  `OBJECT_SIDECARS`; array coercion still applies to everything else — writing an object
  through the array path would silently persist `[]` and destroy every collection.
- **Grouping lives in `index.json`, never in front-matter, and vice versa.** Status,
  platform and publish date belong to the article; membership and order belong to the
  index. Mirroring either into the other is how the two start disagreeing.

Keep new content within these rules and the folder stays sorted automatically.
