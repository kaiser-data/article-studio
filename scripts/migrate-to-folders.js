#!/usr/bin/env node
/* ============================================================
   Article Studio — one-time migration to per-article folders

     articles/<slug>.md          ->  articles/<slug>/article.md
     articles/images/<claimed>   ->  articles/<slug>/images/<claimed>

   Three rules, in priority order:
     1. Nothing is ever deleted. Everything is backed up first.
     2. Ownership is READ from each article's images: front-matter, never
        guessed from filenames.
     3. An image claimed by nobody stays exactly where it is.

   Front-matter is not rewritten: "images/a.png" is already relative, so it
   resolves against the new folder unchanged.

   Usage:  node scripts/migrate-to-folders.js          (dry run)
           node scripts/migrate-to-folders.js --apply
   ============================================================ */
const fs = require("fs");
const path = require("path");
const FM = require("../shared/frontmatter.js");
const Collections = require("../shared/collections.js");

const DRAFT = "article.md";
const NOT_ARTICLES = new Set(["voice.md", "readme.md"]);

function copyTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name), dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dst);
    else fs.copyFileSync(src, dst);
  }
}

function articleFiles(dir) {
  return fs.readdirSync(dir)
    .filter(f => f.endsWith(".md") && !NOT_ARTICLES.has(f.toLowerCase()))
    .sort();
}

function imageNames(parsed) {
  return (parsed.images || [])
    .map(im => (typeof im === "string" ? im : (im && im.path) || ""))
    .filter(Boolean)
    .map(p => p.replace(/^images\//, ""));
}

function migrate(articlesDir, opts) {
  const apply = !!(opts && opts.apply);

  // Guard, not idempotence: a half-finished second run is worse than a refusal.
  for (const entry of fs.readdirSync(articlesDir, { withFileTypes: true })) {
    if (entry.isDirectory() && fs.existsSync(path.join(articlesDir, entry.name, DRAFT))) {
      throw new Error(`articles/ is already migrated (found ${entry.name}/${DRAFT}).`);
    }
  }

  const files = articleFiles(articlesDir);
  const imagesDir = path.join(articlesDir, "images");
  const onDisk = fs.existsSync(imagesDir)
    ? fs.readdirSync(imagesDir).filter(n => n !== ".gitkeep")
    : [];

  const claims = new Map();                        // image name -> [slug]
  const plan = [];
  for (const file of files) {
    const slug = file.replace(/\.md$/, "");
    const parsed = FM.parseFrontmatter(fs.readFileSync(path.join(articlesDir, file), "utf8"));
    const imgs = imageNames(parsed).filter(n => onDisk.indexOf(n) !== -1);
    for (const n of imgs) claims.set(n, (claims.get(n) || []).concat(slug));
    plan.push({ file, slug, images: imgs });
  }

  const orphans = onDisk.filter(n => !claims.has(n));
  const result = {
    moved: plan.map(p => ({ from: p.file, to: `${p.slug}/${DRAFT}` })),
    images: [], copied: [], orphans, indexRewritten: false, backup: null, errors: []
  };
  if (!apply) return result;

  // Backup BEFORE the first write. If this fails, nothing has moved yet.
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backup = path.join(path.dirname(articlesDir), `articles-backup-${stamp}`);
  copyTree(articlesDir, backup);
  result.backup = backup;

  for (const p of plan) {
    const folder = path.join(articlesDir, p.slug);
    fs.mkdirSync(folder, { recursive: true });
    fs.renameSync(path.join(articlesDir, p.file), path.join(folder, DRAFT));

    if (p.images.length) fs.mkdirSync(path.join(folder, "images"), { recursive: true });
    for (const name of p.images) {
      const src = path.join(imagesDir, name);
      const dst = path.join(folder, "images", name);
      const shared = (claims.get(name) || []).length > 1;
      if (shared) { fs.copyFileSync(src, dst); result.copied.push(`${p.slug}/${name}`); }
      else if (fs.existsSync(src)) { fs.renameSync(src, dst); result.images.push(`${p.slug}/${name}`); }
    }
  }

  // Shared images were copied, so their originals are still in articles/images/.
  for (const [name, owners] of claims) {
    if (owners.length > 1) { try { fs.unlinkSync(path.join(imagesDir, name)); } catch (e) {} }
  }

  const idxPath = path.join(articlesDir, "index.json");
  if (fs.existsSync(idxPath)) {
    const idx = Collections.parse(fs.readFileSync(idxPath, "utf8"));
    const rename = new Map(plan.map(p => [p.file, `${p.slug}/${DRAFT}`]));
    const next = {
      version: idx.version,
      collections: idx.collections.map(c => ({
        id: c.id, label: c.label, items: c.items.map(i => rename.get(i) || i)
      }))
    };
    fs.writeFileSync(idxPath, JSON.stringify(next, null, 2), "utf8");
    result.indexRewritten = true;
  }
  return result;
}

if (require.main === module) {
  const apply = process.argv.indexOf("--apply") !== -1;
  const dir = path.join(__dirname, "..", "articles");
  try {
    const r = migrate(dir, { apply });
    console.log(apply ? "MIGRATED" : "DRY RUN — nothing written. Re-run with --apply.");
    for (const m of r.moved) console.log(`  draft   ${m.from} -> ${m.to}`);
    for (const i of r.images) console.log(`  image   ${i}`);
    for (const c of r.copied) console.log(`  copied  ${c} (claimed by more than one article)`);
    for (const o of r.orphans) console.log(`  left    images/${o} (claimed by no article)`);
    if (r.backup) console.log(`\n  backup  ${r.backup}`);
  } catch (e) {
    console.error("Migration refused: " + e.message);
    process.exit(1);
  }
}

module.exports = { migrate };
