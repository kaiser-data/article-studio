# Persist clean article state after successful saves

## Problem

`commitSave()` writes the article to `localStorage` while `_dirty` is still true,
then saves it to the connected backend or folder and clears `_dirty` only in
memory. A later page load restores the stale true flag. During backend import,
`mergeImportedArticles()` treats that article as unsaved and skips the newer
file on disk.

The result is that Article Studio can display an older browser copy even though
the newest Markdown file was saved correctly.

## Design

Keep the existing dirty-state and conflict behavior. After a connected save
returns success, clear `_dirty` and persist the resulting clean article state to
`localStorage`. Do not clear or persist a clean flag when the write conflicts or
fails; those paths must continue protecting the browser copy.

This is intentionally a save-boundary repair. It does not change startup merge
precedence, force-reload behavior, article content, or the storage schema.

## Testing

Add a regression test around the save lifecycle that verifies:

- a successful connected save persists `_dirty: false` after the write;
- a conflicting save leaves the local article dirty;
- a failed save does not falsely persist a clean state.

Run the focused regression test first, then the complete `npm test` suite and
`git diff --check`.

## Success criteria

After an article saves successfully, reloading Article Studio allows the newer
backend/disk article to replace the browser copy. Genuine unsaved edits and
conflicts remain protected.
