/**
 * Turns what the config says into where it goes.
 *
 * The config names the people in a photo and, separately, who won what. Everything else —
 * which face belongs to which name, where a badge points, how tight the crop sits — is
 * measured rather than typed. `people[i]` is the ith face from the left; that ordering is
 * the entire contract, and it is why a count mismatch cancels the feature instead of
 * guessing: an award pinned to the wrong member is worse than no badge at all.
 */
const Faces = require("./faces.js");

/** Every winner name in the awards list, however the entry was written. */
function winnerNames(awards) {
  const names = [];
  for (const entry of awards || []) {
    if (entry.winner) names.push(entry.winner);
    for (const w of entry.winners || []) names.push(typeof w === "string" ? w : w.name);
  }
  return names;
}

/** Badges for the people in this photo who won something, at their measured anchor. */
function badgesFor(people, anchors, awards) {
  const seat = new Map(people.map((name, i) => [name, anchors[i]]));
  const badges = [];

  for (const entry of awards || []) {
    const label = entry.award;
    for (const raw of entry.winners || (entry.winner ? [entry.winner] : [])) {
      const name = typeof raw === "string" ? raw : raw.name;
      const at = seat.get(name);
      // A winner who is not in this photo simply has no badge — that is the normal case
      // for awards handed out off-camera, so it is not worth a warning.
      if (at) badges.push({ award: label, x: at.x, y: at.y });
    }
  }
  return badges;
}

function enrichPhoto(photo, awards, detect, notes) {
  const measured = detect(photo.file);
  if (!measured) return photo;

  const next = { ...photo };
  const region = Faces.protectedRegion(measured.faces);

  // A hand-set crop is the author's override and always wins.
  if (!next.crop && region) next.crop = region;

  if (!photo.people || photo.badges) return next;

  if (photo.people.length !== measured.faces.length) {
    notes.push(
      `${photo.file}: ${measured.faces.length} Gesichter erkannt, ` +
        `${photo.people.length} Namen genannt — Badges ausgelassen, bitte prüfen.`,
    );
    return next;
  }

  const badges = badgesFor(photo.people, Faces.anchors(measured.faces), awards);
  if (badges.length) next.badges = badges;
  return next;
}

/**
 * A new spec with derived crops and badges. `detect` is injected so the test suite can
 * run without Vision, and so a preview can reuse one measurement pass.
 */
function enrich(spec, { detect = Faces.detect } = {}) {
  const notes = [];
  const photos = spec.photos.map((p) => enrichPhoto(p, spec.awards, detect, notes));
  return { spec: { ...spec, photos }, notes };
}

module.exports = { enrich, winnerNames };
