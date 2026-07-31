#!/usr/bin/env node
/**
 * Measure what a draft ACTUALLY becomes after export, against the platform's limits.
 *
 *   node scripts/measure-post.js articles/<file>.md
 *
 * Uses shared/platform.js — the same transforms the app and the tests run, so this
 * can no longer drift from what you actually paste. Exit 0 = all gates pass.
 */
const fs = require("fs");

const Platform = require("../shared/platform.js");
const FM = require("../shared/frontmatter.js");

const LIMITS = { minTags: 3, maxTags: 5 };

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/measure-post.js articles/<file>.md");
  process.exit(2);
}

const raw = fs.readFileSync(file, "utf8");
const article = FM.parseFrontmatter(raw, require("path").basename(file, ".md"));
if (!article.platform) article.platform = "linkedin";

const m = Platform.measure(article);
const { text, links } = Platform.toLinkedIn(article.body);
const tags = (text.match(/#\w+/g) || []).length;

const checks = [
  ["exported length", `${m.chars} / ${m.limit}`, !m.over],
  ["headroom", `${m.limit - m.chars}`, !m.over],
  ["hook (line 1)", `${m.hook} / ${m.hookLimit}`, m.hook <= m.hookLimit],
  ["hashtags", `${tags}`, tags >= LIMITS.minTags && tags <= LIMITS.maxTags],
  ["links in body", `${links.length}`, links.length === 0],
];

for (const [label, value, ok] of checks) {
  console.log(`${ok ? "✓" : "✗"} ${label.padEnd(16)} ${value}`);
}
if (links.length) {
  console.log("\n  Move these to the first comment:");
  links.forEach(l => console.log(`  - ${l.text} → ${l.url}`));
}

// Write the paste-ready text to exports/ — NOT into articles/, which the app
// constrains to flat .md plus a fixed set of sidecars (see docs/ARCHITECTURE.md).
const path = require("path");
fs.mkdirSync("exports", { recursive: true });
const out = path.join("exports", path.basename(file).replace(/\.md$/, ".linkedin.txt"));
fs.writeFileSync(out, text);
console.log(`\npaste-ready → ${out}`);

process.exit(checks.every(c => c[2]) ? 0 : 1);
