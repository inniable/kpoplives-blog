import fs from 'node:fs';
import path from 'node:path';

const dist = 'D:/kpoplivesbolg/dist';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== 'reports') walk(p, out);
    } else if (e.name === 'index.html' && p.includes(`${path.sep}posts${path.sep}`)) {
      out.push(p);
    }
  }
  return out;
}

const files = walk(dist);
const dels = [];
const stars = [];

for (const f of files) {
  const h = fs.readFileSync(f, 'utf8');
  const s = h.indexOf('class="prose"');
  if (s < 0) continue;
  const e = h.indexOf('</article>', s);
  const body = h.slice(s, e > s ? e : undefined);
  const rel = path.relative(dist, f).replace(/\\/g, '/');
  if (body.includes('<del>')) dels.push(rel);
  if (body.includes('**')) stars.push(rel);
}

console.log(`POST HTML AUDITED: ${files.length}`);
console.log(`PAGES WITH <del>: ${dels.length}`);
for (const p of dels) console.log(`  DEL: ${p}`);
console.log(`PAGES WITH LITERAL **: ${stars.length}`);
for (const p of stars) console.log(`  STAR: ${p}`);
