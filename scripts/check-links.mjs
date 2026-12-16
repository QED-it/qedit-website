#!/usr/bin/env node
/**
 * Verify that every external link in the static export is nofollow,
 * unless it is listed in FOLLOW (src/lib/links.mjs).
 *
 * Run AFTER `npm run build`:
 *   node scripts/check-links.mjs
 */

import fs from 'fs';
import path from 'path';
import { isExternal, isNofollow } from '../src/lib/links.mjs';

const OUT_DIR = 'out';

if (!fs.existsSync(OUT_DIR)) {
  console.error(`✗ ${OUT_DIR}/ not found. Run \`npm run build\` first.`);
  process.exit(1);
}

const pages = fs
  .readdirSync(OUT_DIR, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('.html'));

const attr = (tag, name) => new RegExp(`\\s${name}=(["'])(.*?)\\1`, 'i').exec(tag)?.[2] ?? '';

let checked = 0;
const followed = new Set();
const missing = [];

for (const page of pages) {
  const html = fs.readFileSync(path.join(OUT_DIR, page), 'utf8');
  for (const [tag] of html.matchAll(/<a\s[^>]*>/gi)) {
    const href = attr(tag, 'href');
    if (!isExternal(href)) continue;
    checked++;
    if (attr(tag, 'rel').split(/\s+/).includes('nofollow')) continue;
    if (isNofollow(href)) missing.push(`${page}: ${href}`);
    else followed.add(href);
  }
}

console.log(`Checked ${checked} external links in ${pages.length} pages`);
if (followed.size > 0) {
  console.log(`\nℹ Followed, as listed in FOLLOW:`);
  for (const href of [...followed].sort()) console.log(`  ${href}`);
}

if (missing.length > 0) {
  console.error(`\n✗ ${missing.length} external link(s) without nofollow:`);
  for (const m of missing) console.error(`  ${m}`);
  console.error('\nUse linkRel() in JSX, or add the link to FOLLOW in src/lib/links.mjs.');
  process.exit(1);
}

console.log('✓ All other external links are nofollow.');
