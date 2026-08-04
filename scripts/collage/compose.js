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

module.exports = { naturalHeight, subtreeAspect, place };
