/**
 * Vertical flow layout for the club collage, with an adaptive composition.
 *
 * WhatsApp Status (9:16) has room for two photos and a full award list. LinkedIn's 4:5
 * does not — forced into the same composition the photos collapse into strips. So the
 * layout solves rather than assumes: it lays out the richest composition that still
 * leaves the photos a usable height, and steps down when it does not fit.
 *
 *   two photos + award list  →  two photos + award grid  →  one photo + award grid
 */
const { COLORS, FONTS, SCALE } = require("./brand.js");
const T = require("./text.js");
const S = require("./svg.js");
const C = require("./compose.js");

const MAX_STRETCH = 1.18; // a taller-than-natural box crops the sides; keep it mild
const BADGE_MAX_SHARE = 0.62; // badge stack may cover at most this much of the photo
const GAP_MIN = 20;
const GAP_MAX = 72;

/** `density` < 1 shrinks type and padding, buying height for the photos. */
function metricsFor(w, density = 1) {
  const d = (v) => Math.round(v * density);
  return {
    density,
    margin: d(Math.round(w * 0.055)),
    logoH: d(Math.round(w * 0.088)),
    cardPad: d(Math.round(w * 0.032)),
    rowH: d(Math.round(w * 0.062)),
    trophy: d(Math.round(w * 0.038)),
    size: Object.fromEntries(Object.entries(SCALE).map(([k, v]) => [k, d(Math.round(w * v))])),
  };
}

// ---------------------------------------------------------------- header

function buildHeader(spec, m, contentW, logoAspect) {
  const logoW = Math.round(m.logoH * logoAspect);
  const kickerX = logoW + Math.round(m.margin * 0.38);
  const kicker = spec.kicker.toUpperCase();
  const kickerSize = T.fitLines(kicker, FONTS.measure.bold, m.size.kicker, contentW - kickerX, 1, 14).size;

  const head = T.fitLines(spec.headline, FONTS.measure.heavy, m.size.headline, contentW, 3, 30);
  const lineH = Math.round(head.size * 1.18);
  const gap = Math.round(m.logoH * 0.28);
  const height = m.logoH + gap + head.lines.length * lineH;

  return {
    height,
    render(x, y) {
      const parts = [S.image(spec.logo, { x, y, w: logoW, h: m.logoH })];
      parts.push(
        S.text(kicker, {
          x: x + kickerX,
          y: y + Math.round(m.logoH * 0.62),
          size: kickerSize,
          weight: 700,
          fill: COLORS.white,
          spacing: Math.max(1.5, kickerSize * 0.08),
          opacity: 0.92,
        }),
      );
      let ty = y + m.logoH + gap + Math.round(head.size * 0.82);
      for (const line of head.lines) {
        parts.push(S.text(line, { x, y: ty, size: head.size, weight: 800, fill: COLORS.white }));
        ty += lineH;
      }
      return parts.join("\n");
    },
  };
}

// ---------------------------------------------------------------- awards

/**
 * An award can go to several people, and at this club a shared "Toastmaster des Abends"
 * covers the evening's functionaries — so who won says less than which role they held.
 * Entries therefore normalise to a list of {name, role}: `winner: "X"` still works,
 * `winners: [{name, role}]` carries the detail.
 */
function normalizeAward(entry) {
  const winners = entry.winners
    ? entry.winners.map((w) => (typeof w === "string" ? { name: w } : w))
    : entry.winner
      ? [{ name: entry.winner }]
      : [];
  return { label: String(entry.award || "").toUpperCase(), winners };
}

function buildAwards(spec, m, contentW, mode) {
  const title = (spec.awardsTitle || "Sieger des Abends").toUpperCase();
  const inner = contentW - m.cardPad * 2;
  const titleH = Math.round(m.size.cardTitle * 1.1);
  const titleGap = Math.round(m.cardPad * 0.62);
  // With named badges on the photo the card repeats itself; `awardsCard: false` drops it
  // and hands the height to the photo, which is what keeps the crop tight.
  const awards = spec.awardsCard === false ? [] : (spec.awards || []).map(normalizeAward);

  const cols = mode === "grid" ? 2 : 1;
  const colGap = mode === "grid" ? Math.round(m.cardPad * 0.9) : 0;
  const cellW = Math.round((inner - colGap * (cols - 1)) / cols);

  // Rows size themselves: a role line or a second winner needs the space, a plain
  // name does not. A fixed height would either clip the long ones or pad the rest.
  const nameH = Math.round(m.size.winner * 1.16);
  const roleH = Math.round(m.size.winner * 0.92);
  const entryH = awards.map((a) => {
    const stackedLabel = cols > 1 ? Math.round(m.size.award * 1.12) : 0;
    const body = a.winners.reduce((sum, w) => sum + nameH + (w.role ? roleH : 0), 0);
    return Math.max(m.rowH, stackedLabel + body + Math.round(m.cardPad * 0.62));
  });

  // In a two-column grid a row is as tall as its tallest cell.
  const rowHeights = [];
  for (let i = 0; i < awards.length; i += cols) {
    rowHeights.push(Math.max(...entryH.slice(i, i + cols)));
  }
  // No awards means no card at all — an empty rounded box is worse than nothing.
  if (!awards.length) return { height: 0, render: () => "" };

  const height =
    m.cardPad * 2 + titleH + titleGap + rowHeights.reduce((a, b) => a + b, 0);

  return {
    height,
    render(x, y) {
      const parts = [S.card({ x, y, w: contentW, h: height })];
      const titleY = y + m.cardPad + Math.round(m.size.cardTitle * 0.86);
      parts.push(
        S.text(title, {
          x: x + m.cardPad,
          y: titleY,
          size: m.size.cardTitle,
          weight: 800,
          fill: COLORS.maroon,
          spacing: m.size.cardTitle * 0.1,
        }),
      );
      parts.push(
        S.rule({
          x: x + m.cardPad,
          y: titleY + Math.round(m.size.cardTitle * 0.42),
          w: Math.round(m.size.cardTitle * 2.6),
          color: COLORS.gold,
          thickness: 4,
        }),
      );

      const gridTop = y + m.cardPad + titleH + titleGap;
      const lastRow = rowHeights.length - 1;

      awards.forEach((entry, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = x + m.cardPad + col * (cellW + colGap);
        const cy = gridTop + rowHeights.slice(0, row).reduce((a, b) => a + b, 0);
        const h = rowHeights[row];

        parts.push(
          renderAward(entry, { x: cx, y: cy, w: cellW, h, m, stacked: cols > 1, nameH, roleH }),
        );
        if (row !== lastRow) {
          parts.push(S.rule({ x: cx, y: cy + h - 1, w: cellW, color: COLORS.hairline, thickness: 1 }));
        }
      });
      return parts.join("\n");
    },
  };
}

/** Largest size at which every name still fits the space left beside the label. */
function fitNames(winners, room, start) {
  let size = start;
  while (size > 15 && winners.some((wn) => T.measure(wn.name, FONTS.measure.medium, size).w > room)) {
    size -= 1;
  }
  return size;
}

function renderAward(entry, { x, y, w, h, m, stacked, nameH, roleH }) {
  const parts = [];
  const pad = Math.round(m.cardPad * 0.31);
  const tR = m.trophy / 2;
  const textX = x + m.trophy + Math.round(m.trophy * 0.42);
  const { label, winners } = entry;

  const bodyH = winners.reduce((sum, wn) => sum + nameH + (wn.role ? roleH : 0), 0);

  if (stacked) {
    // Two-column grid: label above, winners beneath it.
    const labelH = Math.round(m.size.award * 1.12);
    const top = y + Math.max(pad, (h - labelH - bodyH) / 2);
    const labelSize = Math.round(m.size.award * 0.92);

    parts.push(S.trophy({ cx: x + tR, cy: top + labelH * 0.34, size: m.trophy, fill: COLORS.gold }));
    parts.push(
      S.text(label, {
        x: textX, y: top + Math.round(labelSize * 0.86), size: labelSize,
        weight: 800, fill: COLORS.maroon, spacing: 0.6,
      }),
    );

    let ty = top + labelH;
    const nameSize = fitNames(winners, w - (textX - x), Math.round(m.size.winner * 0.92));
    for (const wn of winners) {
      parts.push(
        S.text(wn.name, {
          x: textX, y: ty + Math.round(nameSize * 0.86), size: nameSize, weight: 500, fill: COLORS.ink,
        }),
      );
      ty += nameH;
      if (wn.role) {
        parts.push(
          S.text(wn.role, {
            x: textX, y: ty + Math.round(roleH * 0.5), size: Math.round(nameSize * 0.82),
            weight: 400, fill: COLORS.inkSoft,
          }),
        );
        ty += roleH;
      }
    }
    return parts.join("\n");
  }

  // Single column: label left, winners stacked right — shrink names before they collide.
  const top = y + Math.max(pad, (h - bodyH) / 2);
  const labelW = T.measure(label, FONTS.measure.heavy, m.size.award).w;
  const room = w - (textX - x) - labelW - Math.round(m.trophy * 0.6);
  const nameSize = fitNames(winners, room, m.size.winner);

  parts.push(S.trophy({ cx: x + tR, cy: y + h / 2, size: m.trophy, fill: COLORS.gold }));
  parts.push(
    S.text(label, {
      x: textX, y: y + h / 2 + Math.round(m.size.award * 0.34), size: m.size.award,
      weight: 800, fill: COLORS.maroon, spacing: 0.6,
    }),
  );

  let ty = top;
  for (const wn of winners) {
    parts.push(
      S.text(wn.name, {
        x: x + w, y: ty + Math.round(nameSize * 0.86), size: nameSize,
        weight: 500, fill: COLORS.ink, anchor: "end",
      }),
    );
    ty += nameH;
    if (wn.role) {
      parts.push(
        S.text(wn.role, {
          x: x + w, y: ty + Math.round(roleH * 0.5), size: Math.round(nameSize * 0.8),
          weight: 400, fill: COLORS.inkSoft, anchor: "end",
        }),
      );
      ty += roleH;
    }
  }
  return parts.join("\n");
}

// ---------------------------------------------------------------- footer

function buildFooter(spec, m, contentW) {
  const lines = spec.footer?.lines || [];
  const url = spec.footer?.url;
  const ruleH = 4;
  const ruleGap = Math.round(m.size.footer * 0.72);
  const lineH = Math.round(m.size.footer * 1.34);
  const urlH = url ? Math.round(m.size.footerSmall * 1.7) : 0;
  const height = ruleH + ruleGap + lines.length * lineH + urlH;

  return {
    height,
    render(x, y) {
      const cx = x + contentW / 2;
      const parts = [
        S.rule({ x: cx - 60, y, w: 120, color: COLORS.yellow, thickness: ruleH, opacity: 0.95 }),
      ];
      let ty = y + ruleH + ruleGap + Math.round(m.size.footer * 0.5);
      lines.forEach((line, i) => {
        const weight = i === 0 ? 800 : 500;
        const fitted = T.fitLines(line, FONTS.forWeight(weight), m.size.footer, contentW, 1, 18);
        parts.push(
          S.text(fitted.lines[0], {
            x: cx,
            y: ty,
            size: fitted.size,
            weight,
            fill: COLORS.white,
            anchor: "middle",
            opacity: i === 0 ? 1 : 0.9,
          }),
        );
        ty += lineH;
      });
      if (url) {
        parts.push(
          S.text(url, {
            x: cx,
            y: ty + Math.round(m.size.footerSmall * 0.4),
            size: m.size.footerSmall,
            weight: 700,
            fill: COLORS.yellow,
            anchor: "middle",
            spacing: 1.2,
          }),
        );
      }
      return parts.join("\n");
    },
  };
}

// ---------------------------------------------------------------- solver

/** Try one composition at one density; null when it does not belong on this canvas. */
function attempt(spec, format, entry, awardMode, logoAspect, density) {
  const { w, h } = format;
  const m = metricsFor(w, density);
  const contentW = w - m.margin * 2;

  const header = buildHeader(spec, m, contentW, logoAspect);
  const awards = buildAwards(spec, m, contentW, awardMode);
  const footer = buildFooter(spec, m, contentW);

  // Header, photo block, footer, and the award card when there is one.
  const blockCount = 3 + (awards.height ? 1 : 0);
  const gapCount = blockCount - 1;
  const fixed = header.height + awards.height + footer.height;

  const avail = h - m.margin * 2 - fixed - gapCount * GAP_MIN;
  if (avail <= 0) return null;

  const laid = C.fit(entry, spec.photos, {
    width: contentW,
    maxHeight: avail,
    gap: GAP_MIN,
    stretch: MAX_STRETCH,
  });
  if (!laid) return null;

  // Whatever the photos did not use becomes breathing room, capped so gaps stay tidy.
  const slack = h - m.margin * 2 - fixed - laid.height;
  const gap = Math.max(GAP_MIN, Math.min(GAP_MAX, Math.floor(slack / gapCount)));
  const leftover = slack - gap * gapCount;

  return {
    m, contentW, header, awards, footer, gap, leftover, format, awardMode, spec,
    area: { height: laid.height },
    composition: laid.name,
    localTiles: laid.tiles,
    photos: [...new Set(laid.tiles.map((t) => t.photo))].sort((a, b) => a - b).map((i) => spec.photos[i]),
  };
}

/**
 * Lay out the richest composition the canvas can carry, stepping down until one fits.
 * Order matters: try every arrangement of the full set before shedding a photo, and shed
 * photos before shrinking type. Returns null when even the last step fails — the caller
 * must not paper over that, because a plan built for a different canvas rasterises
 * squashed.
 */
/**
 * An override may be one value for every channel or a map keyed by channel. Both forms
 * exist because most nights want neither and the odd one wants only 4:5 changed.
 */
function forChannel(value, key) {
  if (!value || typeof value === "string") return value;
  return key in value ? value[key] : undefined;
}

/** A spec whose per-channel overrides have been collapsed to this one channel's values. */
function forFormat(spec, format) {
  const photos = spec.photos.map((p) => {
    const crop = p.crop && !("x" in p.crop) ? forChannel(p.crop, format.key) : p.crop;
    if (crop === p.crop) return p;
    // The layout sizes a box for the crop's shape, not the file's, so a channel-specific
    // crop has to bring its own aspect with it.
    const aspect = crop && p.w && p.h ? (p.w * crop.w) / (p.h * crop.h) : p.aspect;
    return { ...p, crop, aspect };
  });
  return { ...spec, photos };
}

function solve(rawSpec, format, logoAspect) {
  const spec = forFormat(rawSpec, format);
  const want = forChannel(rawSpec.layout, format.key);
  const all = C.catalog(spec.photos.length);
  // An override is a preference: if nothing matching fits, the full catalog still runs,
  // because a missing image is a worse outcome than an unhonoured hint.
  const wanted = (entry) => (want && entry.name.startsWith(want) ? 1 : 0);

  for (const density of [1, 0.88, 0.8]) {
    for (const mode of ["list", "grid"]) {
      const fitting = all
        .map((entry) => {
          const laid = attempt(spec, format, entry, mode, logoAspect, density);
          return laid && { ...laid, preferred: wanted(entry) };
        })
        .filter(Boolean);
      if (!fitting.length) continue;

      // The author's override leads. After that, the composition using the most photos,
      // and of those the one that fills the block: first-fit would hand two landscapes
      // to a side-by-side row on a 9:16 canvas — legal, but it leaves a third of the
      // height unused and shrinks both photos for nothing.
      fitting.sort(
        (a, b) =>
          b.preferred - a.preferred ||
          b.photos.length - a.photos.length ||
          b.area.height - a.area.height,
      );
      return position(fitting[0]);
    }
  }
  return null;
}

/**
 * Move the composition's tiles from block-local coordinates onto the canvas. The block's
 * own origin is not known until the header height and the leftover slack are settled, so
 * compose() works from (0,0) and the offset is applied once, here.
 */
function position(plan) {
  const x = plan.m.margin;
  const y = plan.m.margin + plan.header.height + plan.gap + Math.max(0, plan.leftover);
  return { ...plan, tiles: plan.localTiles.map((t) => ({ ...t, x: t.x + x, y: t.y + y })) };
}

function render(plan) {
  const { m, header, awards, footer, tiles, area, gap, leftover, format } = plan;
  const x = m.margin;

  const parts = [S.backdrop(format.w, format.h)];
  parts.push(header.render(x, m.margin));

  const specPhotos = plan.spec.photos;
  tiles.forEach((tile, i) => {
    const p = specPhotos[tile.photo];
    // Source pixels, or a stand-in with the right aspect when the file was not probed.
    const source = p.w && p.h ? { w: p.w, h: p.h } : { w: (p.aspect || 1) * 1000, h: 1000 };
    const box = { x: tile.x, y: tile.y, w: tile.w, h: tile.h, id: `photo${i}`, crop: p.crop, source };
    const placed = S.photoCropped(p.file, box);
    parts.push(placed.markup);

    // Badges only on the hero: on a small tile the label outgrows the face it points at.
    if (tile.photo === 0 && p.badges?.length) {
      const marks = renderBadges(p.badges, placed.mapPoint, box, format.w);
      // The scrim exists to make the badges readable, so it goes when they do — a dark
      // gradient over the lower half of an unannotated photo is just a stain.
      if (marks) {
        parts.push(S.scrim({ x: tile.x, y: tile.y + tile.h * 0.52, w: tile.w, h: tile.h * 0.48, id: `pscrim${i}` }));
        parts.push(marks);
      }
    }
    if (p.pins?.length) {
      for (const mark of p.pins) {
        parts.push(
          S.pin(mark.n, {
            cx: tile.x + tile.w * (mark.x / 100),
            cy: tile.y + tile.h * (mark.y / 100),
            r: Math.round(format.w * 0.021),
          }),
        );
      }
    }
  });

  let y = m.margin + header.height + gap + Math.max(0, leftover) + area.height + gap;
  if (awards.height) {
    parts.push(awards.render(x, y));
    y += awards.height + gap;
  }
  parts.push(footer.render(x, y));
  return S.document(format.w, format.h, parts.join("\n"));
}

/**
 * Lay award badges over a group photo, one per winner, anchored to where that person
 * stands. Neighbours in a group shot are close together, so badges are stacked into
 * rows: each one drops to the lowest row where it clears the badge before it. Anything
 * that would leave the frame is pulled back inside — a label half off the photo reads as
 * a bug, and a badge that lost its person is worse than no badge.
 */
function placeBadges(badges, mapPoint, box, canvasW) {
  const named = badges.some((b) => b.name);
  const size = Math.round(canvasW * (named ? 0.019 : 0.0195));
  const h = Math.round(size * (named ? 3.1 : 2.15));
  const rowGap = Math.round(h * (named ? 0.16 : 0.3));
  const padX = Math.round(h * (named ? 1.05 : 1.5)); // trophy + inner spacing
  const edge = Math.round(box.w * 0.012);

  const sorted = badges
    .map((b) => {
      const label = String(b.award || "").toUpperCase();
      const at = mapPoint(b.x, b.y);
      const textW = Math.max(
        T.measure(label, FONTS.forWeight(800), b.name ? size * 0.86 : size).w,
        b.name ? T.measure(b.name, FONTS.forWeight(700), size).w : 0,
      );
      const w = Math.round(textW + padX);
      const cx = Math.min(box.x + box.w - w / 2 - edge, Math.max(box.x + w / 2 + edge, at.x));
      return { label, name: b.name, w, cx, anchorY: at.y };
    })
    .sort((a, b) => a.cx - b.cx);

  const rows = []; // right edge of the last badge in each row
  const baseline = box.y + box.h - edge - Math.round(h * 0.35);

  const placed = sorted.map((p) => {
    const left = p.cx - p.w / 2;
    let row = rows.findIndex((rightEdge) => left > rightEdge + rowGap);
    if (row === -1) row = rows.length;
    rows[row] = p.cx + p.w / 2;

    const bottom = baseline - row * (h + rowGap);
    return { ...p, bottom, stemTo: Math.max(box.y + edge, Math.min(p.anchorY, bottom - h - rowGap)) };
  });

  // A narrow tile forces every badge onto its own row, and the stack then covers the
  // people it is supposed to point at. Past this share the labels stop annotating the
  // photo and start replacing it — better to let the award card carry the names alone.
  const stack = rows.length * h + Math.max(0, rows.length - 1) * rowGap;
  return { placed, size, h, fits: stack <= box.h * BADGE_MAX_SHARE };
}

function renderBadges(badges, mapPoint, box, canvasW) {
  const { placed, size, h, fits } = placeBadges(badges, mapPoint, box, canvasW);
  if (!fits) return null;

  return placed
    .map((p) =>
      S.badge(p.label, { cx: p.cx, bottom: p.bottom, w: p.w, h, size, name: p.name, stemTo: p.stemTo }),
    )
    .join("\n");
}

/**
 * Whether the hero's badges survived this plan. The layout drops them when they would
 * cover the photo, and the author needs to hear that — the award card still lists every
 * winner, but who is who in the picture is exactly what the badges were for.
 */
function badgesDropped(plan) {
  const hero = plan.tiles.find((t) => t.photo === 0);
  const photo = plan.spec.photos[0];
  if (!hero || !photo?.badges?.length) return false;

  const source = photo.w && photo.h ? { w: photo.w, h: photo.h } : { w: (photo.aspect || 1) * 1000, h: 1000 };
  const { mapPoint } = S.placement({ ...hero, crop: photo.crop, source });
  return !placeBadges(photo.badges, mapPoint, hero, plan.format.w).fits;
}

module.exports = { solve, render, metricsFor, badgesDropped };
