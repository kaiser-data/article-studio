/* ---------------- events ---------------- */
// Connection chip: click to connect when disconnected, or reload when connected.
$("#folderState").onclick = () => {
  if (!bridgeConnected()) return connectFolder();
  const dirty = state.articles.some(a => a._dirty);
  const source = backendBridge ? "backend" : "folder";
  if (dirty && !confirm(`Some articles have unsaved edits. Reload from ${source} anyway?\n\nOK = force reload (your unsaved edits are discarded)\nCancel = keep your edits`)) {
    return backendBridge ? importFromBackend({ force: false }) : importFromFolder({ force: false });
  }
  backendBridge ? importFromBackend({ force: dirty }) : importFromFolder({ force: dirty });
};
$("#keepMine").onclick = () => resolveConflict("mine");
$("#loadTheirs").onclick = () => resolveConflict("theirs");
$("#newBtn").onclick = openTemplateModal;
$("#tplClose").onclick = closeTemplateModal;
$("#tplModal").onclick = e => { if (e.target.id === "tplModal") closeTemplateModal(); };
$("#railPublish").onclick = openExport;
$("#railCopy").onclick = copyPlatformReady;
$("#focusToggle").onclick = toggleRail;
$("#detailsBtn").onclick = toggleInspector;
$("#sidebarToggle").onclick = toggleSidebar;
$("#exportClose").onclick = closeExport;
$("#exportModal").onclick = e => { if (e.target.id === "exportModal") closeExport(); };
$$("#exportSeg button").forEach(b => b.onclick = () => { exportFormat = b.dataset.fmt; renderExport(); });
$("#exportCopy").onclick = () => { navigator.clipboard.writeText($("#exportOut").value); toast("Copied. Paste into " + exportFormat + ".", "good"); };
$("#exportDownload").onclick = () => {
  const a = current(); if (!a) return;
  const blob = new Blob([toICS(a)], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const el = document.createElement("a");
  el.href = url; el.download = slugify(a.title) + ".ics"; el.click();
  URL.revokeObjectURL(url);
  toast("Downloaded .ics", "good");
};
$("#exportPdf").onclick = printPdf;
$("#exportDocx").onclick = downloadDocx;
$("#calendarBtn").onclick = openCalendar;
$("#calClose").onclick = closeCalendar;
$("#calPrev").onclick = () => calShift(-1);
$("#calNext").onclick = () => calShift(1);
$("#calToday").onclick = () => { const d = new Date(); calYear = d.getFullYear(); calMonth = d.getMonth(); renderCalendar(); };
$("#calModal").onclick = e => { if (e.target.id === "calModal") closeCalendar(); };
$("#menuBtn").onclick = () => $("#menuModal").classList.add("show");
$("#closeMenu").onclick = closeMenu;
$("#menuModal").onclick = e => { if (e.target.id === "menuModal") closeMenu(); };

/* Voice guide and Writing skills are reached from the Agents tab itself
   (wireAgentConfig) — the menu no longer duplicates them, so the ⋯ modal is
   file actions only. */
$("#exportJsonBtn").onclick = exportJson;
$("#importJsonBtn").onclick = () => $("#jsonFile").click();
$("#jsonFile").onchange = e => { if (e.target.files[0]) importJson(e.target.files[0]); };
$("#syncAllBtn").onclick = syncAll;
$("#helpBtn").onclick = () => { closeMenu(); showHelp(); };

$("#search").oninput = e => { searchText = e.target.value.toLowerCase(); renderSidebar(); };

$("#edTitle").oninput = () => { const a = current(); if (a) { a.title = $("#edTitle").value; scheduleSave(); } };
$("#mdInput").oninput = () => { const a = current(); if (a) { a.body = $("#mdInput").value; updateCounter(); if (railOpen) renderRail(); scheduleSave(); } };

// Pasting styled text from LinkedIn would poison the draft with glyphs an
// agent can't match ("𝗯𝘂𝗶𝗹𝘁" never matches "built"). Convert it on the way in.
$("#mdInput").addEventListener("paste", e => {
  const text = (e.clipboardData || window.clipboardData).getData("text");
  const cleaned = Unicode.normalizeToMarkdown(text);
  if (cleaned === text) return;                  // nothing styled — let the browser handle it
  e.preventDefault();
  const ta = $("#mdInput");
  ta.setRangeText(cleaned, ta.selectionStart, ta.selectionEnd, "end");
  syncFromTextarea();
  toast("Pasted styling converted to Markdown.", "good");
});
$("#edPlatform").onchange = () => { const a = current(); if (a) { a.platform = $("#edPlatform").value; updateCounter(); if (railOpen) renderRail(); renderInspector(); renderSidebar(); scheduleSave(); } };
$("#edStatus").onchange = () => { const a = current(); if (a) { a.status = $("#edStatus").value; renderSidebar(); scheduleSave(); } };
$("#deleteBtn").onclick = deleteCurrent;

/* Reveal the Details panel on the Agents tab, optionally expanding a config
   section (voice guide / writing skills) and focusing something inside it. */
function openAgentSection(section = "", focusSel = "") {
  setLayout({ inspector: true, inspTab: "agents" });
  agentSection = section;
  renderInspector();
  if (focusSel) setTimeout(() => { const el = $(focusSel); if (el) el.focus(); }, 30);
}

// ✨ Agent opens Details on the Agents tab, cursor in the prompt
$("#askAgentBtn").onclick = () => openAgentSection(agentSection, "#agentPrompt");

$$("#inspTabs button").forEach(b => b.onclick = () => { setLayout({ inspTab: b.dataset.tab }); renderInspector(); });

$$("#sideTabs button").forEach(b => b.onclick = () => { setLayout({ sideTab: b.dataset.tab }); renderSidebar(); });

document.addEventListener("keydown", e => {
  if ((e.metaKey || e.ctrlKey) && e.key === "s") { e.preventDefault(); commitSave(); toast("Saved."); }
  if ((e.metaKey || e.ctrlKey) && e.key === "n" && !e.shiftKey) { e.preventDefault(); newArticle(); }
  if ((e.metaKey || e.ctrlKey) && e.key === ".") { e.preventDefault(); toggleRail(); }
  if ((e.metaKey || e.ctrlKey) && e.key === "\\") { e.preventDefault(); toggleSidebar(); }
  if ((e.metaKey || e.ctrlKey) && e.key === "/") { e.preventDefault(); toggleInspector(); }
  if ((e.metaKey || e.ctrlKey) && e.key === "b") { e.preventDefault(); wrapSelection("**", "**"); }
  if ((e.metaKey || e.ctrlKey) && e.key === "i") { e.preventDefault(); wrapSelection("*", "*"); }
});

function showHelp() {
  $("#menuModal").classList.add("show");
  const m = $("#menuModal .modal");
  m.innerHTML = `
    <h3>How the agent bridge works</h3>
    <p>This app, Codex, Claude Code, and Grok Build can share the same files.</p>
    <ol style="font-size:13px;color:var(--text-dim);line-height:1.7;padding-left:18px">
      <li>Click <b>🔗 Connect articles folder</b> (or start with <code>serve.command</code> for the backend).</li>
      <li>Every article gets its own folder — <kbd>articles/&lt;slug&gt;/article.md</kbd> for the draft, with <kbd>images/</kbd> alongside it. The draft is Markdown with YAML front-matter (title, platform, status, tags, images).</li>
      <li>Use the <b>Agents</b> tab (right panel) to pick <b>Codex</b>, <b>Claude Code</b>, or <b>Grok Build</b>, then polish, rewrite hooks, or generate alt text. Run directly or copy the prompt.</li>
      <li>Hit <b>↻ Reload</b> to pull agent edits into the app.</li>
      <li>The <b>◫ Preview</b> rail always shows exactly what you'll paste — Unicode for LinkedIn, clean Markdown for Medium. Toggle it with <kbd>⌘.</kbd></li>
    </ol>
    <p style="margin-top:14px;font-size:12px">Copy from the rail, or hit <b>⤴ Export</b> for every platform format, the first-comment block, the <kbd>.ics</kbd> file — and a <b>PDF</b> or editable <b>Word</b> copy to send someone before you publish.</p>
    <div class="row"><button class="btn primary" onclick="document.getElementById('menuModal').classList.remove('show')">Got it</button></div>`;
  m.querySelector(".btn.primary").onclick = closeMenu;
}

/* ---------------- boot ---------------- */
loadLocal();
if (!bridgeConnected()) setFolderState(null);
initLayout();          // restores the persisted panel layout before the first paint
renderAll();
renderToolbar();
checkBackend(false);
// open most recent if any
if (state.articles.length) { currentId = state.articles[0].id; openEditor(); }
