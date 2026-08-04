/**
 * Compositions as trees, so a stack, a justified row and a mosaic are one mechanism.
 *
 *   { photo: 0 }                          a tile
 *   { split: "row", children: [...] }     side by side, widths follow the aspect ratios
 *   { split: "col", children: [...] }     stacked, one shared width
 *
 * The point of the tree is that its height at a given width is exact arithmetic rather
 * than a search: a row divides the width among its children in proportion to their
 * aspects; a column adds their heights. That makes "does this composition fit?" a
 * question the solver can answer without rendering anything.
 */

const isLeaf = (node) => node.photo !== undefined;

/** Height this subtree wants at the given width, gaps included. */
function naturalHeight(node, photos, width, gap) {
  if (isLeaf(node)) return Math.round(width / photos[node.photo].aspect);

  const kids = node.children;
  const inner = gap * (kids.length - 1);

  if (node.split === "row") {
    // Children share one height; their widths are proportional to their aspects, so the
    // shared height is simply the usable width over the summed aspect.
    const total = kids.reduce((sum, k) => sum + subtreeAspect(k, photos), 0);
    return Math.round((width - inner) / total);
  }
  return kids.reduce((sum, k) => sum + naturalHeight(k, photos, width, gap), 0) + inner;
}

/**
 * Width-to-height ratio of a subtree, ignoring gaps. Gaps shift the result by a percent
 * or two, which the exact placement below absorbs — carrying them through here would
 * make the ratio depend on the width and cost the closed form.
 */
function subtreeAspect(node, photos) {
  if (isLeaf(node)) return photos[node.photo].aspect;
  const kids = node.children.map((k) => subtreeAspect(k, photos));
  return node.split === "row"
    ? kids.reduce((a, b) => a + b, 0)
    : 1 / kids.reduce((sum, a) => sum + 1 / a, 0);
}

/**
 * Tiles filling the box exactly. The last child of every split absorbs the rounding
 * remainder, so edges stay flush — three independently rounded shares leave a seam that
 * shows as a bright line against a photo.
 */
function place(node, photos, box, gap) {
  if (isLeaf(node)) return [{ photo: node.photo, x: box.x, y: box.y, w: box.w, h: box.h }];

  const kids = node.children;
  const shares = kids.map((k) => subtreeAspect(k, photos));
  const last = kids.length - 1;
  const tiles = [];

  if (node.split === "row") {
    const avail = box.w - gap * last;
    const total = shares.reduce((a, b) => a + b, 0);
    let x = box.x;
    kids.forEach((kid, i) => {
      const w = i === last ? box.x + box.w - x : Math.round((avail * shares[i]) / total);
      tiles.push(...place(kid, photos, { x, y: box.y, w, h: box.h }, gap));
      x += w + gap;
    });
    return tiles;
  }

  const avail = box.h - gap * last;
  const inverse = shares.map((a) => 1 / a);
  const total = inverse.reduce((a, b) => a + b, 0);
  let y = box.y;
  kids.forEach((kid, i) => {
    const h = i === last ? box.y + box.h - y : Math.round((avail * inverse[i]) / total);
    tiles.push(...place(kid, photos, { x: box.x, y, w: box.w, h }, gap));
    y += h + gap;
  });
  return tiles;
}

// A tile may not fall below this share of the block width, nor be cropped much past its
// own shape — both are the point at which a mosaic starts looking like an accident.
const MIN_TILE_SHARE = 0.26;
const MAX_TILE_SKEW = 1.7;
const MAX_ROW = 3;

const leafOf = (i) => ({ photo: i });

// A split with one child is that child. Without this collapse the catalog grows twins —
// col(hero, one) is literally the stack — and an override picks whichever came first.
const splitOf = (kind, children) =>
  children.length === 1 ? children[0] : { split: kind, children };
const rowOf = (...children) => splitOf("row", children);
const colOf = (...children) => splitOf("col", children);

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/**
 * The compositions worth trying, richest first, degrading to the hero alone.
 *
 * A named catalog rather than free enumeration: the club should be recognisable across
 * evenings, and the same photos should always give the same picture. The order is the
 * priority — shed a photo only after every arrangement of the full set has been refused.
 */
function catalog(count) {
  const entries = [];

  for (let uses = count; uses >= 1; uses--) {
    if (uses === 1) {
      entries.push({ name: "solo", tree: leafOf(0), uses: 1 });
      continue;
    }
    const rest = Array.from({ length: uses - 1 }, (_, i) => i + 1);
    const rows = chunk(rest, MAX_ROW).map((r) => rowOf(...r.map(leafOf)));

    // Hero on top, the rest justified beneath it. With a single other photo this is the
    // plain stack, so it is left to the stack entry at the end rather than duplicated.
    if (uses > 2) entries.push({ name: `heroRow${uses}`, tree: colOf(leafOf(0), ...rows), uses });

    // Hero beside a column of the others — reads well when the rest are portraits.
    entries.push({ name: `heroSide${uses}`, tree: rowOf(leafOf(0), colOf(...rest.map(leafOf))), uses });

    // The mosaic: hero over a row of small tiles, one photo running the full height
    // alongside. Needs at least three others to be worth the shape.
    if (uses >= 4) {
      const tall = rest[rest.length - 1];
      const small = rest.slice(0, -1);
      entries.push({
        name: `heroTall${uses}`,
        tree: rowOf(colOf(leafOf(0), rowOf(...small.map(leafOf))), leafOf(tall)),
        uses,
      });
    }

    // Plain stack last: always fits something, never surprises.
    entries.push({ name: `stack${uses}`, tree: colOf(leafOf(0), ...rest.map(leafOf)), uses });
  }
  return entries;
}

/** True when no tile is squeezed below reading size or cropped past its own shape. */
function acceptable(tiles, photos, width) {
  for (const t of tiles) {
    if (t.w < width * MIN_TILE_SHARE) return false;
    if (t.h <= 0 || t.w <= 0) return false;
    const skew = t.w / t.h / photos[t.photo].aspect;
    if (skew > MAX_TILE_SKEW || skew < 1 / MAX_TILE_SKEW) return false;
  }
  return true;
}

/**
 * Lay a catalog entry into a block of the given width and at most the given height.
 * Returns null when it does not belong there, which is the signal to try the next entry.
 */
function fit(entry, photos, { width, maxHeight, gap, stretch = 1 }) {
  const natural = naturalHeight(entry.tree, photos, width, gap);
  if (natural <= 0) return null;

  // Growing a block past its natural height crops the tiles; allow that only mildly.
  // Falling short of it is allowed without limit here — squeezing shows up as skew, and
  // acceptable() rejects it there rather than guessing a floor twice.
  const height = Math.round(Math.min(natural * stretch, maxHeight));
  if (height <= 0) return null;

  const tiles = place(entry.tree, photos, { x: 0, y: 0, w: width, h: height }, gap);
  if (!acceptable(tiles, photos, width)) return null;

  return { name: entry.name, tiles, height };
}

module.exports = { naturalHeight, subtreeAspect, place, catalog, fit, acceptable };
