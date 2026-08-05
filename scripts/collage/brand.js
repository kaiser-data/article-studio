/**
 * Toastmasters brand tokens and channel presets for the club collage.
 *
 * The backdrop stops are sampled from the club's previous collage, so a new one sits
 * next to the old ones in the feed without looking like a different club.
 */

// Official Toastmasters International palette.
const COLORS = {
  maroon: "#772432",
  maroonDeep: "#5d1b26",
  blue: "#004165",
  blueDeep: "#0b3a55",
  gray: "#a9b2b1",
  yellow: "#f2df74",
  gold: "#e3b64c",
  white: "#ffffff",
  ink: "#16242e",
  inkSoft: "#4a5b66",
  hairline: "#dfe4e7",
};

// Sampled down the left edge of the reference collage (see git history for the probe).
const BACKDROP = [
  [0.0, "#762232"],
  [0.26, "#c79fa8"],
  [0.44, "#f8f4f5"],
  [0.54, "#e7ecf0"],
  [0.63, "#aec2cd"],
  [0.84, "#225a79"],
  [1.0, "#0b4a6b"],
];

/**
 * SVG font-family goes through fontconfig; the IM names are what `magick` measures with.
 * The two must agree per weight — measuring Bold and rendering 800 picks the Heavy face,
 * which is ~7% wider, and the text silently overruns the margin it was fitted to.
 */
const FONTS = {
  family: "Avenir Next, Avenir, Helvetica Neue, Arial, sans-serif",
  measure: {
    heavy: "Avenir-Next-Heavy",
    bold: "Avenir-Next-Bold",
    medium: "Avenir-Next-Medium",
    book: "Avenir-Next-Regular",
  },
  weight: { heavy: 800, bold: 700, medium: 500, book: 400 },
};

/** The measuring face for a rendered font-weight. Keeps fit and render in sync. */
FONTS.forWeight = (weight) =>
  weight >= 800 ? FONTS.measure.heavy
  : weight >= 700 ? FONTS.measure.bold
  : weight >= 500 ? FONTS.measure.medium
  : FONTS.measure.book;

/**
 * Channel presets. Both are portrait: WhatsApp Status fills a 9:16 phone screen,
 * LinkedIn's 4:5 is the tallest the feed shows without cropping.
 */
const FORMATS = {
  whatsapp: { key: "whatsapp", label: "WhatsApp Status", w: 1080, h: 1920, quality: 88 },
  linkedin: { key: "linkedin", label: "LinkedIn Feed", w: 1080, h: 1350, quality: 92 },
};

// Type scale, expressed against canvas width so both formats stay in proportion.
const SCALE = {
  kicker: 0.0235,
  headline: 0.052,
  cardTitle: 0.0275,
  award: 0.0255,
  winner: 0.0255,
  footer: 0.0275,
  footerSmall: 0.0225,
};

module.exports = { COLORS, BACKDROP, FONTS, FORMATS, SCALE };
