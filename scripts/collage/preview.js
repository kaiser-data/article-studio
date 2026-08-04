/**
 * A contact sheet showing what the detector saw: every photo at full frame, each face
 * boxed and named, and the derived crop drawn over it.
 *
 * This stands in for a drag editor. The author does not need to place anything — they
 * need to check one picture and, in the rare case it is wrong, reach for the crop
 * override. Building it as an image rather than a UI keeps the whole feature inside the
 * same SVG pipeline the collages already use.
 */
const { COLORS, FONTS } = require("./brand.js");
const T = require("./text.js");
const S = require("./svg.js");
const Faces = require("./faces.js");

const SHEET_W = 1200;
const PAD = 40;
const LABEL = 30;
const NAME_SIZE = 22;

/**
 * Names under the faces they belong to, stacked into rows where neighbours would collide.
 * People stand shoulder to shoulder, so centred labels overlap — and an unreadable
 * pairing defeats the only thing this sheet exists to show.
 */
function nameLabels(entries) {
  const rows = []; // right edge of the last label in each row
  const lineH = Math.round(NAME_SIZE * 1.25);

  return entries
    .slice()
    .sort((a, b) => a.cx - b.cx)
    .map((e) => {
      const half = T.measure(e.text, FONTS.forWeight(700), NAME_SIZE).w / 2 + 6;
      let row = rows.findIndex((rightEdge) => e.cx - half > rightEdge);
      if (row === -1) row = rows.length;
      rows[row] = e.cx + half;

      return S.text(e.text, {
        x: e.cx, y: e.baseline + row * lineH, size: NAME_SIZE, weight: 700,
        fill: COLORS.white, anchor: "middle",
      });
    })
    .join("\n");
}

/** One photo at full frame, with whatever was detected drawn over it. */
function frame(photo, measured, y, index) {
  const w = SHEET_W - PAD * 2;
  const h = Math.round(w / (photo.w / photo.h));
  const parts = [];

  const source = { w: photo.w, h: photo.h };
  const placed = S.photoCropped(photo.file, { x: PAD, y, w, h, id: `sheet${index}`, source });
  parts.push(placed.markup);

  const at = (px, py) => ({ x: PAD + (px / 100) * w, y: y + (py / 100) * h });

  if (measured) {
    const region = Faces.protectedRegion(measured.faces);
    if (region) {
      const a = at(region.x, region.y);
      const b = at(region.x + region.w, region.y + region.h);
      parts.push(
        `<rect x="${a.x}" y="${a.y}" width="${b.x - a.x}" height="${b.y - a.y}" fill="none"
           stroke="${COLORS.yellow}" stroke-width="4" stroke-dasharray="14 10"/>`,
      );
    }

    // Names only when the list matches the faces one for one — the same rule the badges
    // follow, so the sheet cannot promise a pairing the collage will refuse to draw.
    const named = photo.people && photo.people.length === measured.faces.length;
    const labels = measured.faces.map((f, i) => {
      const a = at(f.x, f.y);
      const b = at(f.x + f.w, f.y + f.h);
      parts.push(
        `<rect x="${a.x}" y="${a.y}" width="${b.x - a.x}" height="${b.y - a.y}" fill="none"
           stroke="${COLORS.gold}" stroke-width="3"/>`,
      );
      return { text: named ? photo.people[i] : String(i + 1), cx: (a.x + b.x) / 2, baseline: b.y + 26 };
    });
    parts.push(nameLabels(labels));
  }

  const status = !measured
    ? "keine Erkennung"
    : photo.people && photo.people.length !== measured.faces.length
      ? `${measured.faces.length} Gesichter erkannt, ${photo.people.length} Namen genannt`
      : `${measured.faces.length} Gesichter`;

  parts.push(
    S.text(`${photo.file.split("/").pop()} — ${status}`, {
      x: PAD, y: y + h + LABEL - 6, size: 22, weight: 500, fill: COLORS.white,
    }),
  );

  return { height: h + LABEL + PAD, markup: parts.join("\n") };
}

/**
 * The whole sheet, one photo per row. Measured twice because the document height is not
 * known until every row is built; detection is cached in a sidecar, so the second pass
 * costs nothing and a spare intermediate structure is not worth its own bug surface.
 */
function sheet(spec, { detect = Faces.detect } = {}) {
  const heights = spec.photos.map((p, i) => frame(p, detect(p.file), 0, i).height);

  let y = PAD;
  const parts = [];
  spec.photos.forEach((p, i) => {
    parts.push(frame(p, detect(p.file), y, i).markup);
    y += heights[i];
  });

  return S.document(SHEET_W, y, [
    `<rect width="${SHEET_W}" height="${y}" fill="${COLORS.ink}"/>`,
    ...parts,
  ].join("\n"));
}

module.exports = { sheet, SHEET_W };
