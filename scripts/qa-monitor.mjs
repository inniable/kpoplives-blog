#!/usr/bin/env node
/**
 * KPOP LIVES — Automated Editorial QA & Technical Reliability Monitor
 * Zero external dependencies. Checks:
 *  1. 4-language (EN/KO/JP/ES) content completeness (AdSense protection)
 *  2. Cover image existence, widescreen aspect ratio (blocks portrait crops), and file size
 *  3. Duplicate coverImage detection across the 5 most recent posts
 *  4. Duplicate post title detection
 *  5. Astro dist/ build output verification for newest posts across all 4 languages
 *  6. Live site availability (/, /ads.txt, /sitemap-index.xml, /robots.txt, /rss.xml, /llms.txt)
 */

import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(process.cwd());
const POSTS_DIR = path.join(ROOT, 'src', 'content', 'posts');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');
const SITE_URL = 'https://kpoplives.net';
const EXPECTED_ADSENSE_PUB = 'pub-2099069564833513';
const TIER2_SINCE = '2026-12-31';
const GROUP_A_ENRICHED = new Set([
  'iu-tokyo-dome-2027-dates-tickets-fan-guide',
  'txt-enhypen-2027-japan-dome-tour-dates-venues-guide',
  '2027-golden-disc-awards-hanoi-watch-schedule-guide',
  '2027-golden-disc-awards-hanoi-lineup-cortis-zb1-yeonjun',
  'riize-2027-live-festivals-album-schedule-guide',
  'riize-mexico-tecate-pal-norte-2027-festival',
  'asea-2027-how-to-vote-idol-champ-mubeat-guide',
  'asea-2027-global-fan-voting-bts-blackpink-ive-aespa',
  'twice-jihyo-emithaus-first-kpop-soloist-vina-del-mar-2027',
  'oftheblue-jyp-new-boy-group-members-out-of-the-blue-2027',
  'virtual-ai-kpop-groups-2026-2027-winkx-h3arus-plave-guide',
  'exo-kase-waking-up-the-city-nmixx-japan-best-december-2026',
]);

function countWords(mdText) {
  return mdText
    .replace(/::youtube\[[^\]]+\]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#*_`|>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function countNonWsChars(mdText) {
  return mdText.replace(/::youtube\[[^\]]+\]/g, '').replace(/\s+/g, '').trim().length;
}

let fails = [];
let warns = [];

function pass(msg) {
  console.log(`PASS  ${msg}`);
}
function warn(msg) {
  warns.push(msg);
  console.log(`WARN  ${msg}`);
}
function fail(msg) {
  fails.push(msg);
  console.log(`FAIL  ${msg}`);
}

/** Read width/height from WebP, PNG, or JPEG binary header without dependencies */
function getImageDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.png' && buf.length >= 24 && buf.toString('ascii', 1, 4) === 'PNG') {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }

  if (ext === '.webp' && buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X' && buf.length >= 30) {
      const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { width: w, height: h };
    }
    if (chunk === 'VP8 ' && buf.length >= 30) {
      const w = buf.readUInt16LE(26) & 0x3fff;
      const h = buf.readUInt16LE(28) & 0x3fff;
      return { width: w, height: h };
    }
    if (chunk === 'VP8L' && buf.length >= 25) {
      const bits = buf.readUInt32LE(21);
      const w = (bits & 0x3fff) + 1;
      const h = ((bits >> 14) & 0x3fff) + 1;
      return { width: w, height: h };
    }
  }

  if ((ext === '.jpg' || ext === '.jpeg') && buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) break;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }

  return null;
}

function parsePost(fileName) {
  const fullPath = path.join(POSTS_DIR, fileName);
  const txt = fs.readFileSync(fullPath, 'utf8');
  const fmEnd = txt.indexOf('\n---', 3);
  const fm = fmEnd !== -1 ? txt.slice(0, fmEnd) : '';
  const body = fmEnd !== -1 ? txt.slice(fmEnd + 4) : txt;

  const getField = (name) => {
    const m = fm.match(new RegExp(`^${name}:\\s*(?:"([^"\\r\\n]+)"|'([^'\\r\\n]+)'|([^\\r\\n]+))`, 'm'));
    return m ? (m[1] ?? m[2] ?? m[3] ?? '').trim() : '';
  };

  const title = getField('title');
  const pubDate = getField('pubDate');
  const noindex = /^noindex:\s*true\s*$/m.test(fm);
  const coverImage = getField('coverImage');
  const coverCredit = getField('coverCredit');
  const sourceUrls = [...fm.matchAll(/url:\s*"?(https?:\/\/[^"\s\r\n]+)"?/g)].map((m) => m[1]);

  const idxKo = body.search(/<!--\s*ko\s*-->/i);
  const idxJp = body.search(/<!--\s*jp\s*-->/i);
  const idxEs = body.search(/<!--\s*es\s*-->/i);

  const en = (idxKo !== -1 ? body.slice(0, idxKo) : body).trim();
  const ko = (idxKo !== -1 ? body.slice(idxKo, idxJp !== -1 ? idxJp : idxEs !== -1 ? idxEs : body.length).replace(/<!--\s*ko\s*-->/i, '') : '').trim();
  const jp = (idxJp !== -1 ? body.slice(idxJp, idxEs !== -1 ? idxEs : body.length).replace(/<!--\s*jp\s*-->/i, '') : '').trim();
  const es = (idxEs !== -1 ? body.slice(idxEs).replace(/<!--\s*es\s*-->/i, '') : '').trim();

  const enEmDashes = en
    .split(/\r?\n/)
    .filter((ln) => !ln.trim().startsWith('|') && !ln.trim().startsWith('#'))
    .reduce((acc, ln) => acc + (ln.match(/—/g)?.length || 0), 0);

  const stat = fs.statSync(fullPath);

  return {
    fileName,
    slug: fileName.replace(/\.md$/i, ''),
    title,
    pubDate,
    noindex,
    mtimeMs: stat.mtimeMs,
    coverImage,
    coverCredit,
    sourceUrls,
    enEmDashes,
    lens: { en: en.length, ko: ko.length, jp: jp.length, es: es.length },
    words: { en: countWords(en), es: countWords(es) },
    nonWsChars: { ko: countNonWsChars(ko), jp: countNonWsChars(jp) },
  };
}

async function run() {
  console.log('=== KPOP LIVES QA & TECH MONITOR ===\n');

  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'));
  const posts = files.map(parsePost);

  // Sort newest first by pubDate then mtime
  const sorted = [...posts].sort((a, b) => {
    if (a.pubDate !== b.pubDate) return b.pubDate.localeCompare(a.pubDate);
    return b.mtimeMs - a.mtimeMs;
  });

  // 1. 4-language AdSense content length check + 2-tier indexed thin-content gate
  const thinPosts = posts.filter((p) => Math.min(p.lens.en, p.lens.ko, p.lens.jp, p.lens.es) < 550);
  if (thinPosts.length > 0) {
    fail(`Thin content (<550 chars in any language): ${thinPosts.map((p) => p.fileName).join(', ')}`);
  } else {
    pass(`All ${posts.length} posts meet >= 550 chars across EN/KO/JP/ES`);
  }

  const indexedPosts = posts.filter((p) => !p.noindex);
  const tier1Fails = indexedPosts.filter(
    (p) => p.words.en < 220 || p.lens.ko < 550 || p.lens.jp < 550
  );
  if (tier1Fails.length > 0) {
    fail(
      `[Tier 1 Gate] Indexed post(s) below EN 220w / KO·JP 550 chars: ${tier1Fails
        .map((p) => `${p.slug}(EN:${p.words.en}w,KO:${p.lens.ko}c,JP:${p.lens.jp}c)`)
        .join(', ')}`
    );
  } else {
    pass(`[Tier 1 Gate] All ${indexedPosts.length} indexed posts meet EN >= 220w & KO/JP >= 550 chars (${posts.length - indexedPosts.length} noindex excluded)`);
  }

  const tier2Targets = indexedPosts.filter(
    (p) => p.pubDate >= TIER2_SINCE || GROUP_A_ENRICHED.has(p.slug)
  );
  const tier2Fails = tier2Targets.filter(
    (p) => p.words.en < 350 || p.words.es < 350 || p.nonWsChars.ko < 900 || p.nonWsChars.jp < 900
  );
  if (tier2Fails.length > 0) {
    fail(
      `[Tier 2 Gate] Post(s) below EN·ES 350w / KO·JP 900 non-ws chars: ${tier2Fails
        .map((p) => `${p.slug}(EN:${p.words.en}w,ES:${p.words.es}w,KO:${p.nonWsChars.ko}c,JP:${p.nonWsChars.jp}c)`)
        .join(', ')}`
    );
  } else {
    pass(`[Tier 2 Gate] All ${tier2Targets.length} Group A / >= ${TIER2_SINCE} posts meet EN·ES >= 350w & KO·JP >= 900 non-ws chars`);
  }

  // Check newest 3 posts against stricter 900-char rule
  const recentShort = sorted.slice(0, 3).filter((p) => Math.min(p.lens.en, p.lens.ko, p.lens.jp, p.lens.es) < 900);
  if (recentShort.length > 0) {
    warn(`Recent post(s) below 900-char target in at least one language: ${recentShort.map((p) => `${p.slug} (${JSON.stringify(p.lens)})`).join('; ')}`);
  } else {
    pass(`Newest 3 posts all meet >= 900 chars across all 4 languages`);
  }

  // 2. Duplicate titles check
  const titleMap = new Map();
  for (const p of posts) {
    if (!p.title) continue;
    titleMap.set(p.title, (titleMap.get(p.title) || 0) + 1);
  }
  const dupTitles = [...titleMap.entries()].filter(([, c]) => c > 1);
  if (dupTitles.length > 0) {
    fail(`Duplicate titles found: ${dupTitles.map(([t]) => t).join(' | ')}`);
  } else {
    pass(`Zero duplicate titles across ${posts.length} posts`);
  }

  // 3. Cover image existence, aspect ratio (block portrait crops!), and file size
  const checkedCovers = new Set();
  let brokenCovers = [];
  let portraitCovers = [];
  let heavyCovers = [];

  for (const p of posts) {
    if (!p.coverImage) {
      brokenCovers.push(`${p.fileName} (missing)`);
      continue;
    }
    if (!p.coverImage.startsWith('/')) {
      warn(`External coverImage URL in ${p.fileName}: ${p.coverImage}`);
      continue;
    }
    const cleanCoverPath = p.coverImage.split('?')[0];
    const localPath = path.join(PUBLIC_DIR, cleanCoverPath);
    if (!fs.existsSync(localPath)) {
      brokenCovers.push(`${p.fileName} -> ${p.coverImage}`);
      continue;
    }
    if (!checkedCovers.has(cleanCoverPath)) {
      checkedCovers.add(cleanCoverPath);
      const sizeKb = Math.round(fs.statSync(localPath).size / 1024);
      if (sizeKb > 500) heavyCovers.push(`${p.coverImage} (${sizeKb}KB)`);
      const dims = getImageDimensions(localPath);
      if (dims) {
        const ratio = dims.width / dims.height;
        if (ratio < 1.25) {
          portraitCovers.push(`${p.coverImage} (${dims.width}x${dims.height}, ratio ${ratio.toFixed(2)})`);
        }
      }
    }
  }

  if (brokenCovers.length > 0) fail(`Broken/missing coverImage(s): ${brokenCovers.join(', ')}`);
  else pass(`All ${posts.length} posts have valid local coverImage files`);

  if (portraitCovers.length > 0) fail(`Portrait/non-widescreen coverImage(s) detected (risk of forehead crop): ${portraitCovers.join(', ')}`);
  else pass(`All ${checkedCovers.size} unique cover images are widescreen (ratio >= 1.25)`);

  if (heavyCovers.length > 0) warn(`Heavy cover image(s) > 500KB: ${heavyCovers.join(', ')}`);
  else pass(`All cover images are lightweight (<= 500KB)`);

  // 4. Recent 5 posts duplicate coverImage check
  const top5 = sorted.slice(0, 5);
  const top5Covers = new Map();
  for (const p of top5) {
    if (!top5Covers.has(p.coverImage)) top5Covers.set(p.coverImage, []);
    top5Covers.get(p.coverImage).push(p.slug);
  }
  const dupRecentCovers = [...top5Covers.entries()].filter(([, slugs]) => slugs.length > 1);
  if (dupRecentCovers.length > 0) {
    warn(`Duplicate coverImage among 5 newest posts: ${dupRecentCovers.map(([img, slugs]) => `${img} -> [${slugs.join(', ')}]`).join('; ')}`);
  } else {
    pass(`Top 5 newest posts all have distinct cover images`);
  }

  // 4b. AdSense Content Hygiene gates (coverCredit, EN em-dash density, newest post deep sources)
  const missingCredits = posts.filter((p) => !p.coverCredit);
  if (missingCredits.length > 0) {
    fail(`Missing coverCredit in ${missingCredits.length} post(s): ${missingCredits.slice(0, 5).map((p) => p.slug).join(', ')}`);
  } else {
    pass(`All ${posts.length} posts include explicit coverCredit attribution`);
  }

  const heavyEmDash = posts.filter((p) => p.enEmDashes > 3);
  if (heavyEmDash.length > 0) {
    warn(`Excessive EN em-dashes (>3) in ${heavyEmDash.length} post(s): ${heavyEmDash.slice(0, 5).map((p) => `${p.slug}(${p.enEmDashes})`).join(', ')}`);
  } else {
    pass(`All ${posts.length} posts pass EN em-dash hygiene (<= 3 per article)`);
  }

  const recentBareSources = sorted.slice(0, 3).filter((p) =>
    p.sourceUrls.some((u) => !u.replace(/^https?:\/\/[^/]+/, '').replace(/^\/+|\/+$/g, ''))
  );
  if (recentBareSources.length > 0) {
    warn(`Newest post(s) contain bare homepage-only source URL(s): ${recentBareSources.map((p) => p.slug).join(', ')}`);
  } else {
    pass(`Newest 3 posts use deep primary source URLs (no bare homepages)`);
  }

  // 5. Local dist/ build check for newest 3 posts across all 4 languages
  if (fs.existsSync(DIST_DIR)) {
    const missingBuilt = [];
    for (const p of sorted.slice(0, 3)) {
      for (const prefix of ['', 'ko', 'jp', 'es']) {
        const htmlPath = path.join(DIST_DIR, prefix, 'posts', p.slug, 'index.html');
        if (!fs.existsSync(htmlPath)) missingBuilt.push(`${prefix || 'en'}/${p.slug}`);
      }
    }
    if (missingBuilt.length > 0) {
      fail(`Newest post(s) missing from dist/ (stale Astro cache? Run npx astro sync --force && npm run build): ${missingBuilt.join(', ')}`);
    } else {
      pass(`Newest 3 posts verified built in dist/ across EN/KO/JP/ES`);
    }
  } else {
    warn('dist/ directory not found locally (skipping local build artifact check)');
  }

  // 6. Live site availability & ads.txt verification
  const endpoints = ['/', '/ads.txt', '/sitemap-index.xml', '/robots.txt', '/rss.xml', '/llms.txt'];
  for (const ep of endpoints) {
    try {
      const res = await fetch(`${SITE_URL}${ep}`, { redirect: 'follow' });
      if (res.status !== 200) {
        fail(`Live endpoint ${ep} returned HTTP ${res.status}`);
      } else {
        if (ep === '/ads.txt') {
          const text = await res.text();
          if (!text.includes(EXPECTED_ADSENSE_PUB)) {
            fail(`Live /ads.txt missing publisher ID ${EXPECTED_ADSENSE_PUB}`);
          } else {
            pass(`Live /ads.txt (200, contains ${EXPECTED_ADSENSE_PUB})`);
          }
        } else {
          pass(`Live ${ep} (200)`);
        }
      }
    } catch (err) {
      fail(`Live endpoint ${ep} fetch error: ${err.message}`);
    }
  }

  console.log('\n=== SUMMARY ===');
  console.log(`Posts audited: ${posts.length} | FAIL: ${fails.length} | WARN: ${warns.length}`);
  if (fails.length > 0) {
    process.exit(1);
  }
}

run();
