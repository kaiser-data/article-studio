/* ============================================================
   Article Studio — where an article's files live

   One folder per article:
     articles/<slug>/article.md      the draft
     articles/<slug>/images/         its images
     articles/<slug>/sources/        saved files + notes.md
     articles/<slug>/versions/       snapshots

   Every path derivation lives here so the server, the bridge and the
   migration script cannot disagree about the layout.

   safeRelPath is the server's path-traversal defence. It replaced a
   path.basename() flattening that was safe only because the old layout was
   flat — under folders that would silently collapse "slug/article.md" to
   "article.md" and open the wrong file. It is tested, not trusted:
   test/article-path.test.js covers the payloads.
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;   // Node
  else root.ArticlePath = api;                                              // browser -> window.ArticlePath
})(typeof self !== "undefined" ? self : this, function () {

  const DRAFT = "article.md";
  const MAX_DEPTH = 3;                 // <slug>/<kind>/<name>

  // Written as an escape, never as a literal control character — a raw NUL in
  // a source file makes grep and diff treat it as binary. Same reasoning as
  // the TOKEN constant in shared/platform.js.
  const NUL = "\u0000";

  function articleDir(file) {
    const f = String(file || "");
    const cut = f.lastIndexOf("/");
    if (cut !== -1) return f.slice(0, cut);
    return f.replace(/\.md$/, "");     // old flat layout: "slug.md" -> "slug"
  }

  function draftPath(slug) { return String(slug || "") + "/" + DRAFT; }

  function assetPath(file, rel) { return articleDir(file) + "/" + String(rel || ""); }

  function isFoldered(file) { return String(file || "").indexOf("/") !== -1; }

  /* Returns a safe relative path, or null. Rejects rather than sanitises: a
     caller handed null can refuse the request, whereas a silently rewritten
     path is how you end up reading the wrong file without noticing. */
  function safeRelPath(name) {
    const raw = String(name == null ? "" : name);
    if (!raw) return null;
    if (raw.indexOf(NUL) !== -1) return null;
    if (raw.indexOf("\\") !== -1) return null;      // no Windows separators
    if (raw.charAt(0) === "/") return null;         // no absolute paths
    const parts = raw.split("/");
    if (parts.length > MAX_DEPTH) return null;
    for (const p of parts) {
      if (!p || p === "." || p === "..") return null;
    }
    return parts.join("/");
  }

  return { articleDir, draftPath, assetPath, isFoldered, safeRelPath, DRAFT };
});
