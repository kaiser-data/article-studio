# Article Studio

A single-file writing desk for planning, drafting, and shipping articles across
**LinkedIn, Medium, Toastmasters newsletters, Luma events, and blogs** — wired
directly to Codex, Claude Code, or Grok Build through plain Markdown files.

## Run it

**Double-click `serve.command`** (macOS). It starts the local backend server and opens
the app in Chrome, usually at `http://127.0.0.1:8765`. If that port is already
occupied, the launcher falls back to `8766`, `8767`, or `8768`.

Why a server? Chrome only allows the folder bridge in a *secure context*. Opening
`index.html` directly as a `file://` page disables it — so serve over localhost:

```
cd article_publisher
node server.js
# then open http://127.0.0.1:8765/index.html in Chrome / Edge / Brave
```

The safest mode is the local backend bridge. When the backend is running, the app
auto-connects to this repo's `articles/` folder through localhost and does not ask
the browser for broad folder access. This works reliably in Brave because it uses
normal same-origin HTTP calls instead of the browser folder picker.

The older **Connect folder** picker remains as a fallback for Chromium browsers,
but it is no longer required when you start the app with `serve.command` or
`npm start`. Direct Codex runs also require the local backend.

The browser cannot start a backend process by itself, so use `serve.command` to
start the backend. The app checks `/api/health` and enables **Run** for each
engine whose CLI is available (`codex`, `claude`, or `grok` on `PATH`).

**Grok Build:** install/login with the Grok CLI (`grok login`), then pick
**Grok Build** in the Agents tab. Override the binary with `GROK_BIN` if needed;
the server also looks in `~/.grok/bin` and `~/.local/bin`.

## The agent bridge

The app and your coding agent edit the **same files**:

1. Click **🔗 Connect folder** in the app and pick the `articles/` folder.
2. Each article is stored as a `.md` file with YAML front-matter:

   ```yaml
   ---
   title: ...
   platform: linkedin   # linkedin | medium | toastmasters | luma | blog
   status: idea         # idea | drafting | ready | posted
   tags: [toastmasters, it]
   summary: ...
   images: [images/foo.png]
   created: ...
   updated: ...
   id: ...
   ---
   body in markdown
   ```

3. Open the **Agents** tab in the inspector and choose **Codex**,
   **Claude Code**, or **Grok Build** as the target.
4. Pick a task (polish, hook, repurpose, alt text, risk review), then either hit
   **Run** (executes the local CLI via the backend) or **Copy prompt** and paste it
   into your own agent session, e.g.:
   - *"Tighten the hook on `articles/welcome-linkedin-post.md` and keep it under 1300 chars."*
   - *"Turn the Medium draft into a Toastmasters newsletter version."*
   - *"Draft 3 LinkedIn post ideas about Kubernetes and drop them in `articles/` as new files."*
5. Back in the app, hit **↻ Reload** to pull edits in.

> Tip: After agent edits files here, this project's convention is to run
> `graphify update .` if you keep a knowledge graph — not required for the app.

## Styling that survives LinkedIn

LinkedIn strips Markdown, so Article Studio converts formatting to Unicode
glyphs **at export**. Your draft stays plain Markdown, which is what lets
Claude Code / Codex / Grok read and correct it.

| You write | LinkedIn shows |
|---|---|
| `**bold**` | 𝗯𝗼𝗹𝗱 |
| `*italic*` | 𝘪𝘵𝘢𝘭𝘪𝘤 |
| `:mono[code]` | 𝚌𝚘𝚍𝚎 |
| `:script[fancy]` | 𝒻𝒶𝓃𝒸𝓎 |
| `:smallcaps[the problem]` | ᴛʜᴇ ᴘʀᴏʙʟᴇᴍ |
| `:double[proof]` | 𝕡𝕣𝕠𝕠𝕗 |

Select text and use the toolbar, or type the directive by hand. The full list of
18 styles is in the **𝒜 ▾** picker, with a live sample of each.

Three things worth knowing:

- **Most styled characters cost 2** against LinkedIn's 3000-character limit,
  because the mathematical alphabets live outside the Basic Multilingual Plane.
  Small caps, circled and fullwidth cost **1** — same as plain text — so they're
  free styling when the budget is tight. The picker shows each style's cost.
- **Screen readers skip most styled alphabets**, and LinkedIn's search does not
  index them — a styled `#hashtag` stops working as a hashtag. Keep hashtags and
  searchable keywords plain. The picker separates screen-reader-friendly styles
  from the rest rather than hiding the tradeoff.
- **Pasting styled text back in converts it to Markdown automatically**, so a
  draft never ends up holding glyphs an agent cannot edit. `⤓ Normalize` does the
  same for a whole draft on demand.

## Finding your way around

**Focus** answers "what do I publish next": overdue first, then the next seven days, then
ready-but-undated, then drafts ordered by how close they are to passing their gates. Each
card names what is blocking it. Posted and archived work never appears, and the filter rows
deliberately do not apply — a filter silently hiding an overdue article would defeat the tab.

**All** is everything, grouped by status, with filter rows that combine — within a row any,
across rows all. Every chip shows a live count, and chips matching nothing are dimmed.
Rows appear only when they can discriminate: the platform row stays hidden until you have
a second platform.

**NEEDS WORK** is computed, not stored:

| Chip | Means |
|---|---|
| ⛔ Blocked | Over 3000 characters, or a URL that survives into the body |
| ⚠ TODO | Unfinished `<!-- TODO … -->` scaffolding |
| 💤 Stale | Untouched for 7+ days |
| ✓ Postable | Every gate passes and no scaffolding remains |

Cards also mark `⧉ dupe` when another article shares the exact title, and show **exported**
word counts — what actually publishes, not what the draft file contains.

**Archive** holds cleared work. 📥 on an active article archives it (with Undo); permanent
deletion is only offered inside Archive, because `articles/` has no backups. Membership
lives in `articles/index.json`, so it survives a reload and the agents can see it.

## Features

- **Format toolbar** — `B` / `I` (⌘B / ⌘I), an alphabet picker for the other 16
  styles, and a palette of structural glyphs (bullets, arrows, numbered circles,
  dividers, check marks). Everything it inserts is Markdown or plain punctuation.
- **Templates** — "+ New article" opens a picker with ready-made skeletons
  (LinkedIn hook-story-CTA / IT how-to, Medium long-form, Luma event, Toastmasters
  newsletter) that pre-fill structure, platform, and tags. ⌘N still makes a blank.
- **Voice guide** (Agents tab, or ⋯ menu) — your style, rules, and no-gos in one
  place, saved to `articles/voice.md` as you type. The backend prepends it to every
  Codex/Claude/Grok prompt, so polishing sharpens your draft without flattening your voice.
- **Writing skills** — choose an official prompt style in the Agents tab, or write
  custom ones in the same tab. Custom skills are saved to
  `articles/writing-skills.json` and injected into Codex/Claude/Grok prompts.
- **Safe backend folder bridge** — when the local server is running, the browser
  reads and writes only this repo's `articles/` folder through localhost API
  endpoints. No browser folder permission is needed, and paths are sanitized on
  the server.
- **Pipeline board** — Idea → Drafting → Ready → Posted, with multi-select facet
  filters (see *Finding your way around* below).
- **Content calendar & scheduling** — give each article a `publishDate` (Meta tab),
  see a full month calendar (📅 button) with posts colored by platform, plus
  overdue/today/upcoming chips on cards and an upcoming list. Dates round-trip in
  front-matter so the agents see your schedule too.
- **Markdown editor** with Write / Split / Preview and live word + character counts.
- **Pre-publish checklist** — per-platform, in the Tips tab, with a progress bar.
  Measurable items auto-tick live (hook ≤ 210 chars, 3–5 hashtags, word count,
  cover image, image alt text, links out of the LinkedIn body…); the rest are
  manual reminders. Turns the playbooks into an actionable gate before "Posted".
- **Per-platform playbooks** — length targets, hook rules, hashtag and formatting
  tips for LinkedIn, Medium, Toastmasters, Luma, and generic blogs.
- **Image upload** (drag & drop) — auto-compressed/resized on upload (≤1920px),
  saved into `articles/images/` and referenced by relative path, so Medium/Luma
  uploads and agents both see the same files. In browser-only mode, image blobs go
  to **IndexedDB** (not base64 in localStorage) to avoid the ~5MB quota wall.
- **People directory** — save people you want to @mention (name, platform, handle/URL,
  note). Insert mentions into a draft with one click, and **tag people on individual
  photos**. Stored in `articles/people.json` (shared with the agents); photo tags live
  in each article's `imageTags:` front-matter so they survive reloads.
- **Hashtag sets** — reusable tag bundles per topic (Meta tab). Save the current
  article's tags as a named set, then apply a set to any article with one click
  (merged and de-duplicated). Stored in `articles/tagsets.json` (shared with the
  agents), so your LinkedIn hashtag bundles stay consistent across posts.
- **Agent handoff** — choose Codex, Claude Code, or Grok Build, generate task prompts for
  polishing, hook rewrites, repurposing, alt text, or risk review; run them
  directly through the backend or copy them into any agent session.
- **Alt-text generation** — the **Alt text** agent task lists every image in the
  article (with its tagged people) and has the agent *open and look at* each file,
  then write concise, descriptive alt text straight into the `![alt](path)`
  Markdown — naming tagged people, ≤125 chars, no "image of" filler. The
  checklist's *"All images have alt text"* item shows a **✨ agent** shortcut that
  jumps straight to this task when images are missing alt text.
- **Switchable agent backend** — when started through `serve.command`, the
  Codex / Claude Code / Grok Build selector runs the edit through the chosen local CLI
  (`codex exec`, `claude -p`, or `grok --prompt-file … --yolo`) and applies the
  returned draft in the editor.
- **Conflict-safe sync** — if an agent edits a file you have open, the app
  detects it and shows a banner (*Save my version* / *Load file*) instead of
  silently overwriting. **↻ Reload** warns before discarding unsaved in-app edits.
- **Repurpose** (Meta tab → ⤳ *Create variant*) — one click makes a linked copy of a
  draft for another platform (e.g. a Medium piece → a LinkedIn version). Variants stay
  connected as a set listed right above the picker, so one idea can travel across
  LinkedIn, Medium and Toastmasters without copy-paste juggling.
- **Publish-ready export** (⤴ button) — converts a draft to what each platform
  actually accepts: **LinkedIn** (Markdown bold → Unicode bold that survives, links
  pulled into a ready-to-paste *first comment*), **Medium** (clean Markdown), **Plain
  text**, and **Luma** (event description + a downloadable `.ics` from the publish date).
- **Ready view + format control** — the editor can show the platform-ready text
  directly. LinkedIn previews use Unicode emphasis, Medium/blog keep Markdown, and
  Luma/plain text strip Markdown. Use **ƒ Format** only when you want to replace
  the source draft with the publish-ready version.
- **Backup / restore** via JSON, plus "Save all to folder".

## Club-night collages

A draft usually needs a picture. `scripts/make-collage.js` builds one from a small JSON
file per evening and writes both channel formats at once — 9:16 for WhatsApp Status, 4:5
for the LinkedIn feed — into the article's own `images/` folder, where the Images tab
looks for them.

```bash
node scripts/make-collage.js articles/<slug>/collage.json --preview
```

The config says *what* is in the picture, never *where*:

```json
{
  "headline": "Reden, die heute nicht gehalten wurden",
  "awards": [{ "award": "Beste Rede", "winner": "Gabi Becker" }],
  "photos": [
    { "file": "images/gruppe.jpg", "people": ["Mirko Heilck", "Gabi Becker"] }
  ]
}
```

Faces are detected (Apple Vision, cached beside the image), so the crop and every award
badge are measured rather than typed. A badge appears where a name occurs in both
`people` and `awards`; when the two counts disagree the badges are dropped and the script
says so, because a badge on the wrong member is worse than none. `--preview` writes a
contact sheet to check that pairing at a glance.

Several photos are composed rather than queued: the layout is a tree of rows and columns
whose height at a given width is exact arithmetic, so the solver can try named
compositions and keep the one that fits best. Two landscapes stack full-width on 9:16 and
sit side by side on 4:5 — same photos, different arrangement, instead of dropping one on
the tighter canvas.

Details, the composition catalog and the escape hatches: [`scripts/collage/README.md`](scripts/collage/README.md).

## Folders

```
article_publisher/
├── index.html              # the app (UI)
├── server.js               # local backend: static files + /api/run (codex / claude / grok)
├── shared/frontmatter.js   # article <-> Markdown schema, shared by app + backend
├── serve.command           # macOS launcher (starts backend, opens Chrome)
├── package.json            # npm start / npm test
├── test/                   # plain node scripts, no framework
├── scripts/
│   ├── make-collage.js     # club-night collage: one config → both channel formats
│   └── collage/            # brand, text metrics, faces, compositions, render
├── assets/                 # club logo (not in git — see below)
├── articles/               # ← connect this folder (drafts stay local, git-ignored)
│   ├── welcome-linkedin-post/
│   │   ├── article.md
│   │   ├── collage.json    # optional, only for evenings with a picture
│   │   └── images/
│   └── images/
└── README.md
```

`assets/toastmasters-logo.png` is deliberately not committed: this repo is public and the
logo is someone else's trademark. Supply your own club logo at that path — the collage
scripts and their tests need it.

## Development

`shared/frontmatter.js` is the single source of truth for how an article maps to
its Markdown file — imported by both `index.html` (in the browser) and `server.js`
(in Node), so the two can't drift and drop fields.

```
npm start     # run the backend at http://localhost:8765
npm test      # every suite: front-matter round-trip, export, layout, collage
```

Tests are plain `node` scripts with `assert` — no framework, no watch mode. The collage
suite runs without Vision and without photos: the face rectangles it needs are checked in
as a fixture measured once from a real group shot, so the geometry stays testable on any
machine.

Optional for the collage generator: `brew install imagemagick librsvg` and the Xcode
Command Line Tools for face detection. Without the latter everything still renders — only
the derived crop and the badges fall away.

## Browser note

The live folder sync uses the File System Access API (Chromium browsers). On
Safari/Firefox the app still works fully via `localStorage` — use **Export** /
**Import** from the `⋯` menu to move files to/from your agent instead.
