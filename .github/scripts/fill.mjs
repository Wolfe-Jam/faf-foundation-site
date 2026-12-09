// Fills the <!--auto:key-->…<!--/auto--> spans in index.html with live values,
// writing the result to the path given as the second argument. Any source that
// fails, or answers with something implausible, keeps the value already in the
// file, so a run never breaks the page.
import { readFile, writeFile } from 'node:fs/promises';

const [src, out] = process.argv.slice(2);
let html = await readFile(src, 'utf8');
const values = {};
let fresh = 0; // sources that answered with a usable value
const today = new Date().toISOString().slice(0, 10);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${months[m - 1]} ${d} ${y}`; };
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const current = (key) => (html.match(new RegExp(`<!--auto:${key}-->([\\s\\S]*?)<!--/auto-->`)) || [])[1];

async function json(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'faf-foundation-site weekly update' } });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.json();
}

// Downloads: only a real number, and never below the figure already shown.
try {
  const d = await json('https://faf.one/api/downloads');
  const shown = current('downloads') || '';
  const m = shown.match(/^([\d.]+)([KM])\+$/);
  const floor = m ? Number(m[1]) * (m[2] === 'M' ? 1e6 : 1e3) : 0;
  if (!Number.isFinite(d.total) || d.total < floor) throw new Error(`implausible total ${JSON.stringify(d.total)} (shown ${shown})`);
  const k = Math.floor(d.total / 10000) * 10;
  values.downloads = k >= 1000 ? `${(Math.floor(d.total / 100000) / 10).toFixed(1)}M+` : `${k}K+`;
  fresh++;
} catch (e) { console.warn('downloads kept:', e.message); }

// IETF drafts: the current revision; and if the format draft has expired, say so.
for (const [key, name] of [['ietf_rev', 'draft-wolfe-faf-format'], ['ietf_agent_rev', 'draft-wolfe-faf-agent']]) {
  try {
    const d = await json(`https://datatracker.ietf.org/api/v1/doc/document/${name}/?format=json`);
    if (!/^\d\d$/.test(d.rev)) throw new Error(`unexpected rev ${JSON.stringify(d.rev)}`);
    values[key] = d.rev;
    if (key === 'ietf_rev') {
      const exp = String(d.expires || '').slice(0, 10);
      values.ietf_note = /^\d{4}-\d\d-\d\d$/.test(exp) && exp < today
        ? ` The format draft -${d.rev} expired on ${day(exp)}; the next revision is in progress.`
        : '';
    }
    fresh++;
  } catch (e) { console.warn(`${key} kept:`, e.message); }
}

// Latest: the three newest Release or Milestone posts, by date, none in the future.
try {
  const r = await fetch('https://raw.githubusercontent.com/Wolfe-Jam/faf-one-svelte-new/main/src/lib/blog-posts.js');
  if (!r.ok) throw new Error(`blog-posts.js → ${r.status}`);
  // Read the fields as text; never execute the fetched file.
  const field = (block, name) => {
    const m = block.match(new RegExp(`\\b${name}:\\s*(['"\`])((?:\\\\.|(?!\\1).)*)\\1`));
    return m ? m[2].replace(/\\(.)/g, '$1') : null;
  };
  const posts = (await r.text()).split(/\n\t\{/).slice(1).map((b) => ({
    slug: field(b, 'slug'), title: field(b, 'title'), timestamp: field(b, 'timestamp'), category: field(b, 'category'),
  })).filter((p) => p.slug && p.title && /^\d{4}-\d\d-\d\d$/.test(p.timestamp || '') && p.timestamp <= today);
  const picks = posts
    .filter((p) => ['Release', 'Milestone'].includes(p.category))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 3);
  if (picks.length !== 3) throw new Error(`found ${picks.length} posts`);
  values.latest = picks.map((p) =>
    `<a class="latest-item" href="https://faf.one/${esc(p.slug)}"><span class="latest-cat">${esc(p.category)}</span><span class="latest-title">${esc(p.title)}</span><span class="latest-date">${day(p.timestamp)}</span></a>`
  ).join('\n                ');
  fresh++;
} catch (e) { console.warn('latest kept:', e.message); }

// The day count, for readers without JavaScript (the page script keeps it current).
values.day = String(Math.floor((Date.parse(today) - Date.UTC(2025, 7, 8)) / 86400000));

// "Updated" means something was refreshed: keep the old date if every source failed.
if (fresh > 0) values.updated = day(today);
else console.warn('updated kept: no source answered');

for (const [key, val] of Object.entries(values)) {
  const re = new RegExp(`<!--auto:${key}-->[\\s\\S]*?<!--/auto-->`, 'g');
  const n = (html.match(re) || []).length;
  // A function replacement: a "$" in a value is inserted as written.
  html = html.replace(re, () => `<!--auto:${key}-->${val}<!--/auto-->`);
  console.log(`${key}: ${n} span(s) → ${key === 'latest' ? '3 posts' : JSON.stringify(val)}`);
}
await writeFile(out, html);
