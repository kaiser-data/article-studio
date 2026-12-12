/**
 * Copy sheet: one local HTML page per post with a copy button for every field that
 * goes into the composer (post text, first comment, alt texts, title, hashtags) plus
 * the images to upload. Built by `publish-kit.js --sheet`, linked from tyat's plan page.
 *
 * Read-only view of article.md: rebuild after every text change, never edit here.
 */
const fs = require("fs");
const path = require("path");

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function field(label, text, hint = "") {
  const rows = Math.min(24, Math.max(2, String(text).split("\n").length + 1));
  return `<div class="field"><div class="fhead"><span class="flabel">${esc(label)}</span>`
    + `<span class="count">${String(text).length} chars</span><button data-copy>Copy</button></div>`
    + (hint ? `<p class="hint">${esc(hint)}</p>` : "")
    + `<textarea rows="${rows}" readonly>${esc(text)}</textarea></div>`;
}

/**
 * @param {object} o
 * @param {string} o.file      article.md path (relative to repo root)
 * @param {object} o.article   parsed frontmatter article
 * @param {string} o.text      export text that passed through the gates
 * @param {Array}  o.links     [{text, url}] moved out of the body
 * @param {Array}  o.notes     [{title, body}] comment notes worth surfacing
 * @param {Array}  o.checks    gate checks
 * @param {string} o.fmt       linkedin | whatsapp | medium …
 * @param {string} o.out       where to write the sheet
 */
function writeSheet({ file, article, text, links, notes, checks, fmt, out }) {
  const dir = path.resolve(path.dirname(file));
  const passed = checks.every(c => c.ok);
  const tags = (text.match(/#[\p{L}\p{N}_]+/gu) || []).join(" ");
  const parts = [];

  parts.push(field(fmt === "whatsapp" ? "Message" : "Post text", text,
    fmt === "linkedin" ? "Bold is already Unicode. Set @-mentions in the composer." : ""));

  const h1 = (text.match(/^# (.+)$/m) || [])[1];
  if (h1 || fmt !== "linkedin") parts.unshift(field("Title", h1 || article.title || ""));

  if (fmt !== "whatsapp") {
    const comment = links.map(l => `${l.text && l.text !== l.url ? `${l.text}: ` : ""}${l.url}`).join("\n");
    if (comment) parts.push(field("First comment (links)", comment, "Post right after publishing, not in the body."));
  }

  const images = (article.images || []).map(im => ({ rel: im.path || im.name || im, alt: im.alt || "" }));
  if (images.length) {
    parts.push(`<h2>Images · upload in this order</h2>` + images.map((im, n) => {
      const abs = path.resolve(dir, im.rel);
      const ok = fs.existsSync(abs);
      const src = "file://" + abs.split(path.sep).map(encodeURIComponent).join("/");
      const media = !ok ? `<p class="miss">✗ missing: ${esc(abs)}</p>`
        : /\.(mp4|mov|webm)$/i.test(abs) ? `<video src="${src}" controls muted></video>` : `<img src="${src}" alt="">`;
      return `<figure>${media}<figcaption>${n + 1} · <a href="${src}" download>${esc(path.basename(abs))}</a></figcaption>`
        + (im.alt ? field(`Alt text ${n + 1}`, im.alt) : `<p class="miss">no alt text</p>`) + `</figure>`;
    }).join(""));
  }

  if (tags) parts.push(field("Hashtags", tags));

  const noteHtml = notes.length ? `<details><summary>Notes in the draft (${notes.length})</summary>`
    + notes.map(n => `<h3>${esc(n.title)}</h3><pre>${esc(n.body)}</pre>`).join("") + `</details>` : "";
  const gates = checks.map(c => `<li class="${c.ok ? "ok" : "bad"}">${c.ok ? "✓" : "✗"} ${esc(c.label)} · ${esc(c.value)}</li>`).join("");

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Copy sheet · ${esc(article.title || "")}</title><style>
:root{--bg:#f6f5f1;--card:#fff;--ink:#1d1d1b;--mute:#6b6a65;--line:#e3e1da;--acc:#2f6f4f;--bad:#c2410c}
@media (prefers-color-scheme:dark){:root{--bg:#151614;--card:#1f201d;--ink:#ecebe6;--mute:#9a998f;--line:#33342f;--acc:#7cc59b;--bad:#fb923c}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 -apple-system,system-ui,sans-serif}
main{max-width:760px;margin:auto;padding:24px 16px 64px}h1{font-size:21px;margin:0 0 4px}h2{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin:28px 0 8px}
.meta{color:var(--mute);font-size:13px;margin:0 0 12px}.gates{list-style:none;padding:0;margin:0 0 8px;display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px}.ok{color:var(--acc)}.bad{color:var(--bad);font-weight:600}
.field{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin:12px 0}
.fhead{display:flex;align-items:center;gap:10px}.flabel{font-weight:600;font-size:13px;text-transform:uppercase;letter-spacing:.04em}.count{font-size:12px;color:var(--mute)}
.hint{margin:4px 0 0;font-size:13px;color:var(--mute)}
button{margin-left:auto;border:0;border-radius:8px;padding:7px 16px;background:var(--acc);color:#fff;font:600 13px system-ui;cursor:pointer}button.done{background:var(--ink)}
textarea{display:block;width:100%;margin-top:8px;resize:vertical;font:14px/1.55 -apple-system,system-ui,sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:10px 12px}
figure{margin:14px 0;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--card)}figure img,figure video{max-width:100%;max-height:340px;border-radius:6px;display:block}figcaption{font-size:13px;margin:6px 0}
.miss{color:var(--bad);font-size:13px}pre{white-space:pre-wrap;font:12px ui-monospace,monospace;color:var(--mute)}summary{cursor:pointer;color:var(--mute);margin-top:24px}
</style></head><body><main>
<h1>${esc(article.title || "")}</h1>
<p class="meta">${esc(fmt)} · ${esc(article.status || "")}${article.publishDate ? " · " + esc(article.publishDate) : ""} · built ${new Date().toLocaleString("de-DE")} from <code>${esc(file)}</code></p>
<ul class="gates">${gates}</ul>${passed ? "" : `<p class="bad">Not ready to post: fix the ✗ gates first.</p>`}
${parts.join("\n")}
${noteHtml}
</main><script>
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;const t=b.closest('.field').querySelector('textarea').value;
const done=()=>{b.textContent='Copied ✓';b.classList.add('done');setTimeout(()=>{b.textContent='Copy';b.classList.remove('done')},1400)};
if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,()=>{const a=b.closest('.field').querySelector('textarea');a.select();document.execCommand('copy');done()});
else{const a=b.closest('.field').querySelector('textarea');a.select();document.execCommand('copy');done()}});
</script></body></html>`;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return out;
}

module.exports = { writeSheet };
