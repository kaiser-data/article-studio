/* ---------------- format toolbar ----------------
   Writes MARKDOWN into the draft, never glyphs. Styling is resolved to
   Unicode at export (shared/platform.js), which is what keeps the draft
   readable and correctable by agents. The rail shows the result live. */

// Structural glyphs are inserted literally — they are punctuation, not
// letters, so they cost an agent nothing to read.
const GLYPHS = [
  { label: "Bullets",  items: ["•", "▸", "‣", "◦", "▪", "●"] },
  { label: "Arrows",   items: ["→", "⇒", "↳", "⟶", "➔", "↑", "↓"] },
  { label: "Numbers",  items: ["①", "②", "③", "④", "⑤", "❶", "❷", "❸"] },
  { label: "Marks",    items: ["✓", "✗", "★", "☆", "⚡", "⚠", "❯"] },
  { label: "Dividers", items: ["─────", "· · · · ·", "━━━━━", "⸻"] }
];

// Quick buttons get native Markdown; everything else goes through the picker.
const QUICK = [
  { key: "bold",   md: "**", label: "B", title: "Bold (⌘B)" },
  { key: "italic", md: "*",  label: "I", title: "Italic (⌘I)" }
];

function renderToolbar() {
  const mount = document.getElementById("toolbarMount");
  if (!mount) return;
  const quick = QUICK.map(q =>
    `<button class="tb-btn tb-${q.key}" data-md="${q.md}" title="${q.title}" aria-label="${q.title}">${q.label}</button>`
  ).join("");

  mount.innerHTML = `
    ${quick}
    <span class="tb-div"></span>
    <button class="tb-btn" id="tbStyleBtn" title="More alphabets" aria-haspopup="true" aria-expanded="false">𝒜 ▾</button>
    <button class="tb-btn" id="tbGlyphBtn" title="Insert a symbol" aria-haspopup="true" aria-expanded="false">▸ ▾</button>
    <span class="grow"></span>
    <button class="tb-btn tb-text" id="tbNormalize" title="Convert pasted Unicode styling back to Markdown">⤓ Normalize</button>
    <div class="tb-pop" id="tbStylePop" hidden></div>
    <div class="tb-pop" id="tbGlyphPop" hidden></div>`;

  wireToolbar();
}

function renderStylePop() {
  const safe = [], exotic = [];
  for (const key of Unicode.STYLE_KEYS) {
    const m = Unicode.STYLES[key];
    const row = `<button class="tb-style" data-style="${key}">
        <span class="tb-style-sample">${Unicode.toStyle("Aa", key)}</span>
        <span class="tb-style-label">${m.label}</span>
        <span class="tb-style-cost">${m.cost}×</span>
      </button>`;
    (m.safe ? safe : exotic).push(row);
  }
  return `<div class="tb-pop-head">Screen-reader friendly</div>${safe.join("")}
    <div class="tb-pop-head warn">⚠ Screen readers skip these · not indexed by LinkedIn search</div>${exotic.join("")}
    <div class="tb-pop-note">“2×” means each character costs 2 of your 3000.</div>`;
}

function renderGlyphPop() {
  return GLYPHS.map(g =>
    `<div class="tb-pop-head">${g.label}</div>
     <div class="tb-glyph-row">${g.items.map(ch =>
       `<button class="tb-glyph" data-glyph="${ch}">${ch}</button>`).join("")}</div>`
  ).join("");
}

/* Wrap the current selection, or drop the markers at the cursor ready to
   type into. Uses setRangeText so the browser keeps undo history intact. */
function wrapSelection(before, after) {
  const ta = document.getElementById("mdInput");
  if (!ta || !current()) return;
  const s = ta.selectionStart, e = ta.selectionEnd;
  const selected = ta.value.slice(s, e);
  ta.focus();
  ta.setRangeText(before + selected + after, s, e, "end");
  if (!selected) ta.setSelectionRange(s + before.length, s + before.length);
  syncFromTextarea();
}

function insertAtCursor(text) {
  const ta = document.getElementById("mdInput");
  if (!ta || !current()) return;
  ta.focus();
  ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end");
  syncFromTextarea();
}

function syncFromTextarea() {
  const ta = document.getElementById("mdInput"), a = current();
  if (!ta || !a) return;
  a.body = ta.value;
  updateCounter();
  if (railOpen) renderRail();
  scheduleSave();
}

function closePops() {
  const sp = document.getElementById("tbStylePop"), gp = document.getElementById("tbGlyphPop");
  if (sp) sp.hidden = true;
  if (gp) gp.hidden = true;
  const sb = document.getElementById("tbStyleBtn"), gb = document.getElementById("tbGlyphBtn");
  if (sb) sb.setAttribute("aria-expanded", "false");
  if (gb) gb.setAttribute("aria-expanded", "false");
}

function wireToolbar() {
  document.querySelectorAll("#toolbarMount [data-md]").forEach(b => {
    b.onclick = () => wrapSelection(b.dataset.md, b.dataset.md);
  });

  const styleBtn = document.getElementById("tbStyleBtn");
  const stylePop = document.getElementById("tbStylePop");
  const glyphBtnEl = document.getElementById("tbGlyphBtn");
  const normBtn = document.getElementById("tbNormalize");
  // Bail if the mount was replaced or is missing — every control below lives
  // inside the markup renderToolbar() just wrote.
  if (!styleBtn || !stylePop || !glyphBtnEl || !normBtn) return;

  styleBtn.onclick = e => {
    e.stopPropagation();
    const opening = stylePop.hidden;
    closePops();
    if (!opening) return;
    stylePop.innerHTML = renderStylePop();
    stylePop.hidden = false;
    styleBtn.setAttribute("aria-expanded", "true");
    stylePop.querySelectorAll("[data-style]").forEach(b => b.onclick = () => {
      wrapSelection(":" + b.dataset.style + "[", "]");
      closePops();
    });
  };

  const glyphBtn = glyphBtnEl;
  const glyphPop = document.getElementById("tbGlyphPop");
  glyphBtn.onclick = e => {
    e.stopPropagation();
    const opening = glyphPop.hidden;
    closePops();
    if (!opening) return;
    glyphPop.innerHTML = renderGlyphPop();
    glyphPop.hidden = false;
    glyphBtn.setAttribute("aria-expanded", "true");
    glyphPop.querySelectorAll("[data-glyph]").forEach(b => b.onclick = () => {
      insertAtCursor(b.dataset.glyph + (b.dataset.glyph.length === 1 ? " " : "\n"));
      closePops();
    });
  };

  normBtn.onclick = () => {
    const ta = document.getElementById("mdInput");
    if (!ta || !current()) return;
    const s = ta.selectionStart, e = ta.selectionEnd;
    const hasSel = e > s;
    const target = hasSel ? ta.value.slice(s, e) : ta.value;
    const cleaned = Unicode.normalizeToMarkdown(target);
    if (cleaned === target) return toast("Nothing styled to normalize.", "");
    if (hasSel) ta.setRangeText(cleaned, s, e, "end");
    else ta.value = cleaned;
    syncFromTextarea();
    toast("Unicode styling converted back to Markdown.", "good");
  };

  document.addEventListener("click", closePops);
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") closePops(); });
}
