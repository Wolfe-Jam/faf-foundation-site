// Fills the <!--auto:key-->…<!--/auto--> spans in index.html with live values,
// writing the result to the path given as the second argument. Any source that
// fails keeps the value already in the file, so a run never breaks the page.
import { readFile, writeFile } from 'node:fs/promises';

const [src, out] = process.argv.slice(2);
let html = await readFile(src, 'utf8');
const values = {};
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${months[m - 1]} ${d} ${y}`; };
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function json(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'faf-foundation-site weekly update' } });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.json();
}

try {
  const d = await json('https://faf.one/api/downloads');
  const k = Math.floor(d.total / 10000) * 10;
  values.downloads = k >= 1000 ? `${(Math.floor(d.total / 100000) / 10).toFixed(1)}M+` : `${k}K+`;
} catch (e) { console.warn('downloads kept:', e.message); }

for (const [key, name] of [['ietf_rev', 'draft-wolfe-faf-format'], ['ietf_agent_rev', 'draft-wolfe-faf-agent']]) {
  try {
    const d = await json(`https://datatracker.ietf.org/api/v1/doc/document/${name}/?format=json`);
    if (/^\d\d$/.test(d.rev)) values[key] = d.rev;
  } catch (e) { console.warn(`${key} kept:`, e.message); }
}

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
  })).filter((p) => p.slug && p.title && /^\d{4}-\d\d-\d\d$/.test(p.timestamp || ''));
  const picks = posts.filter((p) => ['Release', 'Milestone'].includes(p.category)).slice(0, 3);
  if (picks.length === 3) {
    values.latest = picks.map((p) =>
      `<a class="latest-item" href="https://faf.one/${esc(p.slug)}"><span class="latest-cat">${esc(p.category)}</span><span class="latest-title">${esc(p.title)}</span><span class="latest-date">${day(p.timestamp)}</span></a>`
    ).join('\n                ');
  }
} catch (e) { console.warn('latest kept:', e.message); }

values.updated = day(new Date().toISOString().slice(0, 10));

for (const [key, val] of Object.entries(values)) {
  const re = new RegExp(`<!--auto:${key}-->[\\s\\S]*?<!--/auto-->`, 'g');
  const n = (html.match(re) || []).length;
  html = html.replace(re, `<!--auto:${key}-->${val}<!--/auto-->`);
  console.log(`${key}: ${n} span(s) → ${key === 'latest' ? '3 posts' : val}`);
}
await writeFile(out, html);
