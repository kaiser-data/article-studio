# Panel layout control — design

_2026-08-02. Spec for the "control which windows you see" arc._

## Problem

Three panels surround the writing surface — sidebar, preview rail, inspector — and the
controls over them are uneven and forgetful.

1. **The sidebar has no off switch.** `styles.css` hardcodes `grid-template-columns: 280px 1fr`
   and nothing ever changes that first track. The rail has `⌘.`, the inspector has `⋯`; the
   sidebar has nothing. 280px is spent permanently.
2. **Layout resets on reload.** `railOpen`, `inspTab`, `activeTab` are plain in-memory globals
   in `app/state.js`; `details-open` is a DOM class set by a click handler. Only `filtersOpen`
   is persisted. Every refresh restores rail-on / inspector-off / Guidance / Focus.
3. **Nothing is resizable.** 280px, 340px and a 55/45 write-vs-rail split are all fixed. With
   all three panels open at 1440px the write column lands near 410px — the title truncates and
   both text columns wrap every six or seven words.
4. **One layout shortcut exists** (`⌘.`). No key reaches the inspector or the sidebar.
5. **The `⋯` modal is an indirection.** Two of its six buttons (`voiceBtn`, `skillsBtn`) close
   the modal and deep-link into the inspector's Agents tab — a modal whose job is to open a panel.

## Core idea: intent vs. effective

Two layers, kept apart:

- **Intent** — what the user last chose. Changes only on toggle or drag. Persisted.
- **Effective** — what renders, derived from intent plus viewport width.

Narrow windows change the effective layout and never write to intent, so widening restores
exactly what was open. The derivation is a pure function of `(intent, width)`, so it is unit
testable with no DOM — the same shape as `shared/facets.js` and `shared/ranking.js`.

## Modules

### `shared/layout-state.js` (pure, ~110 lines)

```js
Layout.DEFAULTS      // intent shape + defaults
Layout.LIMITS        // { sidebarW: [220,420], inspectorW: [280,520], railPct: [20,70] }
Layout.BREAKPOINTS   // { inspector: 1200, sidebar: 950, rail: 760 }
Layout.clamp(key, n) // → number, inside LIMITS
Layout.normalize(raw)// → intent; tolerant of missing/garbage/legacy localStorage
Layout.resolve(intent, width) // → effective
```

`resolve()` returns:

```js
{ sidebar: "expanded"|"rail", rail: bool, inspector: bool,
  sidebarW, inspectorW, railPct,
  forced: { sidebar: bool, rail: bool, inspector: bool } }
```

Width may only ever collapse. It never opens something the user closed. `forced` records *why*
a panel is collapsed so the UI can explain itself rather than appearing broken.

**Forced panels are honest, not silently overridden.** When width forces a panel closed, its
toggle is `disabled` with a tooltip naming the reason. The sidebar is exempt: at `< 950px` it
sits in icon-rail mode, which stays fully usable through peek, so nothing is lost.

### `app/layout.js` (DOM, ~210 lines)

Owns the single `articleStudio.layout` localStorage key, applies effective state as classes and
CSS custom properties on `.app`, runs the three drag handles, binds the shortcuts, and observes
width via `ResizeObserver`.

This also lifts `applyRail()` out of `app/render.js` (currently 428 lines) — layout is not that
file's job.

## Behaviour

### Collapsed sidebar

A 36px strip: expand chevron, the three tab buttons with live counts (Focus / All / Archive),
and a search glyph. Clicking a tab expands the sidebar *and* switches to it. Clicking search
expands and focuses the input.

Hover-peek overlays the full list above the editor rather than pushing it, so the write column
never reflows on a mouse drift. A **250ms dwell** guards the open; leaving the strip dismisses
it. This is the one detail expected to need tuning against real use — if it proves twitchy,
making peek click-only is a one-line change.

### Resizing

Three handles — sidebar right edge, rail left edge, inspector left edge — absolutely positioned
inside their own panel so the grid template keeps its column count. 9px grab zone, `col-resize`,
pointer-events based, double-click resets to the default. Widths clamp through `Layout.clamp`
and persist. The write/rail split stays a percentage so it survives window resizes.

`.publish-rail`'s existing `max-width: 560px` is removed — it would fight the drag.

### Grid

Column tracks become custom properties so JS never writes a `grid-template-columns` string:

```css
.body                        { grid-template-columns: var(--sidebar-w) 1fr; }
.app.details-open .body      { grid-template-columns: var(--sidebar-w) 1fr var(--inspector-w); }
.app.sidebar-rail .body      { grid-template-columns: 36px 1fr; }
.app.sidebar-rail.details-open .body { grid-template-columns: 36px 1fr var(--inspector-w); }
```

### Shortcuts

`⌘\` sidebar · `⌘.` rail (existing) · `⌘/` inspector. None collide with the current `⌘s`,
`⌘n`, `⌘b`, `⌘i`.

### Menu cleanup

Voice guide and Writing skills leave the `⋯` modal. They already render inside the Agents tab;
the modal buttons only closed the modal and deep-linked there. The modal keeps the four real
file actions: export backup, import backup, save all, help.

## State migration

`railOpen`, `inspTab` and `activeTab` move out of `app/state.js` into the persisted intent,
reached through `Layout` accessors. Call sites live in `render.js`, `sidebar.js`, `agents.js`,
`toolbar.js` and `main.js` — mechanical, but a coordinated rename rather than an isolated add.
Project-wide discovery first, one pass, then a post-change search.

`filtersOpen` keeps its own key. Filters themselves stay in-memory and reset on reload by
design — a filter set last night must not hide this morning's work.

## Testing

`test/layout.test.js`, in the house style (`node`, `assert`, `check()` counter), added to the
`npm test` chain as the eighth suite. Cases:

- defaults survive an empty / corrupt / partial stored intent
- clamping at and beyond both ends of every limit
- each breakpoint collapses its own panel and no other
- width never opens a panel the user closed
- an explicitly collapsed panel stays collapsed when the window is wide
- `forced` is set only when width, not intent, caused the collapse
- crossing a breakpoint and back returns the original effective layout

Then a browser click-through against the live backend: toggle each panel, drag each handle,
reload and confirm the layout returns, resize across all three breakpoints and back.

## Out of scope

Workflow mode presets (Plan / Write / Publish), rail-as-overlay, and any change to article
data. `articles/` must be byte-identical afterwards.
