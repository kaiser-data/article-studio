/* ============================================================
   Article Studio — articles/index.json
   Owns ONLY grouping and order. Everything intrinsic to an article
   (title, status, platform, publishDate) stays in front-matter, so the
   two sources can never disagree — which is the whole reason
   shared/frontmatter.js exists.

   `_archive` is a reserved collection id, not a separate mechanism:
   archiving is membership, so un-archiving is one removal and nothing
   can be stranded. Later, each collection id becomes a directory name.

   NOTE: this is an OBJECT sidecar. server.js coerces sidecar JSON to
   arrays by default; see OBJECT_SIDECARS there, without which an index
   sent through /api/meta is written as [] — total silent loss.
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;   // Node
  else root.Collections = api;                                              // browser -> window.Collections
})(typeof self !== "undefined" ? self : this, function () {

  const ARCHIVE_ID = "_archive";
  const VERSION = 1;
  const EMPTY = Object.freeze({ version: VERSION, collections: [] });

  const clone = idx => ({
    version: idx.version || VERSION,
    collections: idx.collections.map(c => ({ id: c.id, label: c.label, items: c.items.slice() }))
  });

  /* Never throws. An unrecognised shape yields EMPTY rather than a
     partially-understood index, because callers write back what they read. */
  function parse(raw) {
    let value = raw;
    if (typeof raw === "string") {
      try { value = JSON.parse(raw); } catch (e) { return EMPTY; }
    }
    if (!value || typeof value !== "object" || Array.isArray(value)) return EMPTY;
    if (!Array.isArray(value.collections)) return EMPTY;
    const collections = value.collections
      .filter(c => c && typeof c === "object" && typeof c.id === "string" && c.id)
      .map(c => ({
        id: c.id,
        label: typeof c.label === "string" ? c.label : c.id,
        items: Array.isArray(c.items) ? c.items.filter(f => typeof f === "string") : []
      }));
    return { version: typeof value.version === "number" ? value.version : VERSION, collections };
  }

  function addTo(idx, collectionId, file, label) {
    const next = clone(idx);
    let col = next.collections.find(c => c.id === collectionId);
    if (!col) { col = { id: collectionId, label: label || collectionId, items: [] }; next.collections.push(col); }
    if (!col.items.includes(file)) col.items.push(file);
    return next;
  }

  function removeFrom(idx, collectionId, file) {
    const next = clone(idx);
    const col = next.collections.find(c => c.id === collectionId);
    if (col) col.items = col.items.filter(f => f !== file);
    if (col && col.id === ARCHIVE_ID && !col.items.length) {
      next.collections = next.collections.filter(c => c.id !== ARCHIVE_ID);
    }
    return next;
  }

  /* Drops one file from every collection. Same shape as prune(), but keyed on
     the file that went away rather than on the set that remains — which is
     what a delete knows, and what merges correctly as an operation. */
  function forget(idx, file) {
    const next = clone(idx);
    next.collections = next.collections
      .map(c => ({ id: c.id, label: c.label, items: c.items.filter(f => f !== file) }))
      .filter(c => c.id !== ARCHIVE_ID || c.items.length);
    return next;
  }

  const archive   = (idx, file) => addTo(idx, ARCHIVE_ID, file, "Archive");
  const unarchive = (idx, file) => removeFrom(idx, ARCHIVE_ID, file);
  const isArchived = (idx, file) => membership(idx, file).indexOf(ARCHIVE_ID) !== -1;

  function membership(idx, file) {
    return idx.collections.filter(c => c.items.indexOf(file) !== -1).map(c => c.id);
  }

  /* Drop entries for files that no longer exist. An emptied *named*
     collection is kept — you created it deliberately — but an empty
     archive is removed, since archive membership is the only thing that
     makes it exist. */
  function prune(idx, knownFiles) {
    const known = new Set(knownFiles || []);
    const next = clone(idx);
    next.collections = next.collections
      .map(c => ({ id: c.id, label: c.label, items: c.items.filter(f => known.has(f)) }))
      .filter(c => c.id !== ARCHIVE_ID || c.items.length);
    return next;
  }

  const userCollections = idx => idx.collections.filter(c => c.id !== ARCHIVE_ID);

  /* An operation, not a document. Sending "archive this file" instead of the
     whole index lets the writer apply it to whatever is currently on disk, so
     a client working from a stale copy cannot revert someone else's change.
     Unknown ops return the index untouched rather than throwing — a caller
     that cannot understand an op must not be able to destroy the index. */
  function applyOp(idx, op) {
    if (!op || typeof op !== "object" || typeof op.file !== "string" || !op.file) return idx;
    if (op.type === "archive") return archive(idx, op.file);
    if (op.type === "unarchive") return unarchive(idx, op.file);
    // A permanently deleted file must leave every collection, not just the
    // archive, or its name lingers in named collections forever.
    if (op.type === "forget") return forget(idx, op.file);
    if (typeof op.collectionId !== "string" || !op.collectionId) return idx;
    if (op.type === "addTo") return addTo(idx, op.collectionId, op.file, op.label);
    if (op.type === "removeFrom") return removeFrom(idx, op.collectionId, op.file);
    return idx;
  }

  return { parse, archive, unarchive, isArchived, membership, prune, userCollections,
           addTo, removeFrom, applyOp, forget, ARCHIVE_ID, VERSION, EMPTY };
});
