/* ---------------- HTML escaping ----------------
   Shared by render.js, agents.js and articles.js as well as this module. */
function esc(s) { return (s == null ? "" : String(s)).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function attr(s) { return esc(s).replace(/"/g,"&quot;"); }

// The live publish rail: shows exactly what you'll paste, transformed for the
// current platform (Unicode bold for LinkedIn, clean Markdown for Medium, …).
function renderRail() {
  const a = current(); if (!a) return;
  const out = platformReady(a);
  const plat = $("#railPlatform");
  if (plat) plat.textContent = out.label || "Preview";
  // The budget now lives in the editor header meter (one number, one place).
  const firstComment = out.links && out.links.length
    ? `👇 Links:\n${out.links.map(l => `${l.text}: ${l.url}`).join("\n")}`
    : "";
  // The hint is the same sentence on every keystroke — it belongs on the
  // platform label as a tooltip, not occupying the top of the rail forever.
  if (plat && out.hint) plat.title = out.hint;
  $("#railBody").innerHTML = `
    <div class="platform-ready">
      <pre>${esc(out.text || "")}</pre>
      ${firstComment ? `
        <div class="first-comment">
          <div class="export-sub">First comment — paste as your first reply so links don't suppress reach</div>
          <pre>${esc(firstComment)}</pre>
          <button class="btn ghost sm" id="railCopyComment" style="margin-top:8px">⧉ Copy first comment</button>
        </div>` : ""}
    </div>`;
  const cc = $("#railCopyComment");
  if (cc) cc.onclick = () => { navigator.clipboard.writeText(firstComment); toast("First comment copied.", "good"); };
}

/* ---------------- backup / import ---------------- */
function exportJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "article-studio-backup.json"; a.click();
  URL.revokeObjectURL(url);
}
function importJson(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      if (data.articles) {
        state = data;
        // backups from older versions may miss newer collections
        if (!state.people) state.people = [];
        if (!state.tagsets) state.tagsets = [];
        if (!state.customSkills) state.customSkills = [];
        if (!state.selectedWritingSkill) state.selectedWritingSkill = "official:none";
        if (typeof state.voice !== "string") state.voice = "";
        saveLocal(); renderAll(); closeMenu(); toast("Backup imported.", "good");
      }
    } catch (e) { toast("Invalid backup file.", "bad"); }
  };
  r.readAsText(file);
}
async function syncAll() {
  if (!bridgeConnected()) { toast("Connect the backend or a folder first.", "bad"); return; }
  let n = 0;
  for (const a of state.articles) { if (await writeArticleFile(a)) n++; }
  saveLocal(); renderSidebar(); closeMenu();
  toast(`Saved ${n} article${n!==1?"s":""} to ${bridgeName()}/`, "good");
}

/* ---------------- helpers ---------------- */
function wordCount(s) { return (s || "").trim() ? s.trim().split(/\s+/).length : 0; }
function fmtDate(iso) { try { return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return iso; } }

/* ---------------- scheduling helpers ---------------- */
function todayKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function dateKey(d) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function fmtDay(key) { try { const [y,m,d] = key.split("-").map(Number); return new Date(y, m-1, d).toLocaleDateString(undefined, { weekday:"short", month:"short", day:"numeric" }); } catch(e){ return key; } }
// returns {label, cls} for a card chip, or null
function scheduleChip(a) {
  if (!a.publishDate) return null;
  if (a.status === "posted") return { label: "✓ " + fmtDay(a.publishDate), cls: "sch-done" };
  const today = todayKey();
  if (a.publishDate < today) return { label: "⚠ " + fmtDay(a.publishDate), cls: "sch-over" };
  if (a.publishDate === today) return { label: "● Today", cls: "sch-today" };
  return { label: "📅 " + fmtDay(a.publishDate), cls: "sch-up" };
}
function toast(msg, kind) {
  const t = document.createElement("div");
  t.className = "toast " + (kind || "");
  t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transition = ".3s"; }, 2600);
  setTimeout(() => t.remove(), 3000);
}
/* A toast with one action. Used for reversible destructive steps, where a
   confirm dialog would be friction and a plain toast would be a dead end.
   Longer-lived than a plain toast — an undo you cannot reach is not an undo. */
function toastUndo(msg, onUndo) {
  const t = document.createElement("div");
  t.className = "toast";
  const span = document.createElement("span");
  span.textContent = msg;
  t.appendChild(span);
  const b = document.createElement("button");
  b.className = "toast-action";
  b.textContent = "Undo";
  b.onclick = () => { t.remove(); onUndo(); };
  t.appendChild(b);
  $("#toasts").appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transition = ".3s"; }, 6000);
  setTimeout(() => t.remove(), 6400);
}
function fileToDataUrl(file) { return new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); }); }
function closeMenu() { $("#menuModal").classList.remove("show"); }

/* ---------------- calendar ---------------- */
let calYear = null, calMonth = null;   // month currently shown (0-based month)
function openCalendar() {
  if (calYear === null) { const d = new Date(); calYear = d.getFullYear(); calMonth = d.getMonth(); }
  $("#calModal").classList.add("show");
  renderCalendar();
}
function closeCalendar() { $("#calModal").classList.remove("show"); }
function calShift(delta) {
  calMonth += delta;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  else if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
}
function renderCalendar() {
  const label = new Date(calYear, calMonth, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  $("#calMonthLabel").textContent = label;

  /* Archived articles are hidden from the sidebar, so showing them here made
     the same article look scheduled in one panel and missing from the other —
     which reads as data loss rather than as an archive. Filtered once, for the
     grid and both lists below. */
  const active = state.articles.filter(a => !isArchived(a));

  // group scheduled articles by date key
  const byDate = {};
  for (const a of active) {
    if (!a.publishDate) continue;
    (byDate[a.publishDate] = byDate[a.publishDate] || []).push(a);
  }

  const first = new Date(calYear, calMonth, 1);
  const startDow = (first.getDay() + 6) % 7;              // Monday-first
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = todayKey();

  const dow = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  let html = `<div class="cal-grid">`;
  for (const d of dow) html += `<div class="cal-dow">${d}</div>`;
  for (let i = 0; i < startDow; i++) html += `<div class="cal-cell empty"></div>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const key = dateKey(new Date(calYear, calMonth, day));
    const items = byDate[key] || [];
    const isToday = key === today;
    html += `<div class="cal-cell ${isToday ? "today" : ""}">
      <div class="cal-daynum">${day}</div>
      <div class="cal-items">
        ${items.map(a => {
          const p = PLATFORMS[a.platform] || PLATFORMS.blog;
          const over = a.status !== "posted" && key < today;
          return `<div class="cal-item ${a.status === "posted" ? "done" : over ? "over" : ""}" data-cal-id="${a.id}" title="${esc(a.title)||"Untitled"} · ${p.label}">
            <span class="cal-dot" style="background:${p.color}"></span>${esc(a.title) || "Untitled"}
          </div>`;
        }).join("")}
      </div>
    </div>`;
  }
  html += `</div>`;
  $("#calBody").innerHTML = html;

  // upcoming list (next scheduled, not yet posted)
  const upcoming = active
    .filter(a => a.publishDate && a.status !== "posted" && a.publishDate >= today)
    .sort((x, y) => x.publishDate.localeCompare(y.publishDate))
    .slice(0, 6);
  const overdue = active
    .filter(a => a.publishDate && a.status !== "posted" && a.publishDate < today)
    .sort((x, y) => x.publishDate.localeCompare(y.publishDate));
  let up = "";
  if (overdue.length) up += `<div class="cal-up-head" style="color:var(--danger)">⚠ Overdue (${overdue.length})</div>` +
    overdue.map(a => calUpRow(a)).join("");
  up += `<div class="cal-up-head">Upcoming</div>`;
  up += upcoming.length ? upcoming.map(a => calUpRow(a)).join("") : `<div class="empty-hint" style="padding:8px">Nothing scheduled. Set a publish date in an article's <b>Meta</b> tab.</div>`;
  $("#calUpcoming").innerHTML = up;

  $$("#calModal [data-cal-id]").forEach(el => el.onclick = () => {
    currentId = el.dataset.calId;
    closeCalendar();
    renderSidebar();
    openEditor();
  });
}
function calUpRow(a) {
  const p = PLATFORMS[a.platform] || PLATFORMS.blog;
  return `<div class="cal-up-row" data-cal-id="${a.id}">
    <span class="cal-dot" style="background:${p.color}"></span>
    <span class="cal-up-date">${fmtDay(a.publishDate)}</span>
    <span class="cal-up-title">${esc(a.title) || "Untitled"}</span>
    <span class="pill" style="border-color:${p.color};color:${p.color}">${p.label}</span>
  </div>`;
}

/* ---------------- platform-ready export ---------------- */
let exportFormat = "linkedin";
// Transforms live in shared/platform.js so the app, the CLI and the tests
// cannot drift. These thin aliases keep existing call sites working.
const stripComments  = (md) => Platform.stripComments(md);
const toLinkedIn     = (md) => Platform.toLinkedIn(md);
const toPlain        = (md) => Platform.toPlain(md);
const platformReady  = (a, fmt) => Platform.platformReady(a, fmt);
function toICS(a) {
  const dt = (a.publishDate || todayKey()).replace(/-/g, "");
  const stamp = nowISO().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const esc = s => (s || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Article Studio//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:" + (a.id || "evt") + "@article-studio",
    "DTSTAMP:" + stamp,
    "DTSTART;VALUE=DATE:" + dt,
    "SUMMARY:" + esc(a.title || "Event"),
    "DESCRIPTION:" + esc(a.summary || toPlain(a.body).slice(0, 500)),
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
}
/* ---------------- shareable review artefacts ----------------
   PDF and .docx are pre-publication review copies — something to send a friend
   before the post goes out — not publishing targets. That is why neither runs
   through platformReady(): the Unicode bold that LinkedIn needs is wrong in a
   document, where it breaks font substitution, search and spellcheck. Both
   walk the structural model in shared/doc-model.js instead. */

// Print-to-PDF rather than a generated .pdf blob: zero dependencies, selectable
// text, live links, and print CSS controls the page breaks. The cost is that
// the user picks "Save as PDF" themselves.
function printPdf() {
  const a = current();
  if (!a) return toast("Open an article first.", "bad");

  const frame = document.createElement("iframe");
  // Off-screen rather than display:none — a hidden frame has no layout, and a
  // frame with no layout prints blank in WebKit.
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:210mm;height:297mm;border:0;opacity:0;pointer-events:none";
  frame.srcdoc = DocHtml.buildHtmlDoc(a);

  frame.onload = () => {
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch (e) {
      toast("Could not open the print dialog.", "bad");
    }
    // Outlives the dialog: removing the frame while the print sheet is still
    // open cancels the job in some browsers.
    setTimeout(() => frame.remove(), 60000);
  };
  document.body.appendChild(frame);
  toast("Opening print dialog — choose “Save as PDF”.", "good");
}

// A real OOXML .docx, built in shared/docx.js. Mirrors the .ics download path.
const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
function downloadDocx() {
  const a = current();
  if (!a) return toast("Open an article first.", "bad");
  try {
    const blob = new Blob([Docx.buildDocx(a)], { type: DOCX_MIME });
    const url = URL.createObjectURL(blob);
    const el = document.createElement("a");
    el.href = url; el.download = (slugify(a.title) || "article") + ".docx"; el.click();
    URL.revokeObjectURL(url);
    toast("Downloaded .docx — editable in Word, Pages and Google Docs.", "good");
  } catch (e) {
    toast("Could not build the .docx file.", "bad");
  }
}

function copyPlatformReady() {
  const a = current();
  if (!a) return toast("Open an article first.", "bad");
  const out = platformReady(a);
  navigator.clipboard.writeText(out.text || "");
  toast(`${out.label} ready text copied.`, "good");
}
function openExport() {
  const a = current();
  if (!a) return toast("Open an article first.", "bad");
  exportFormat = a.platform === "medium" || a.platform === "blog" ? "medium"
    : a.platform === "luma" ? "luma"
    : a.platform === "toastmasters" ? "plain" : "linkedin";
  $("#exportModal").classList.add("show");
  renderExport();
}
function closeExport() { $("#exportModal").classList.remove("show"); }
function renderExport() {
  const a = current(); if (!a) return;
  $$("#exportSeg button").forEach(b => b.classList.toggle("active", b.dataset.fmt === exportFormat));
  const out = $("#exportOut"), extra = $("#exportExtra"), hint = $("#exportHint"), dl = $("#exportDownload");
  extra.innerHTML = ""; dl.style.display = "none"; out.style.display = "block";
  if (exportFormat === "linkedin") {
    const ready = platformReady(a, "linkedin");
    hint.textContent = ready.hint + " Paste the post first, then the comment.";
    out.value = ready.text;
    const links = ready.links || [];
    if (links.length) {
      extra.innerHTML = `<div class="export-sub">First comment (paste after the post):</div>
        <textarea class="export-out sm" id="exportComment" spellcheck="false" aria-label="First comment to paste after the post">👇 Links:\n${links.map(l => `${l.text}: ${l.url}`).join("\n")}</textarea>
        <button class="btn ghost sm" id="copyComment" style="margin-top:6px">⧉ Copy first comment</button>`;
    }
  } else if (exportFormat === "medium") {
    const ready = platformReady(a, "medium");
    hint.textContent = ready.hint;
    out.value = ready.text;
  } else if (exportFormat === "plain") {
    const ready = platformReady(a, "plain");
    hint.textContent = ready.hint;
    out.value = ready.text;
  } else if (exportFormat === "luma") {
    const ready = platformReady(a, "luma");
    hint.textContent = `${ready.hint} Calendar file${a.publishDate ? " for " + fmtDay(a.publishDate) : " uses the Meta publish date when set"}.`;
    out.value = ready.text;
    dl.style.display = "inline-block";
  }
  const cc = $("#copyComment");
  if (cc) cc.onclick = () => { navigator.clipboard.writeText($("#exportComment").value); toast("First comment copied.", "good"); };
}

