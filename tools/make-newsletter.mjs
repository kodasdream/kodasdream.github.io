// Builds the newsletter from posts/*.md: the index, one page per post, posts.json and the RSS feeds.
// Also fills the "latest posts" block on both main pages. Run from the repo root: node tools/build.mjs
// personal-work/ gets the same newsletter without ColoRogue: that category, and any post that names it, is left out.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, esc, V } from './shell.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://kodasdream.github.io';
const CATS = {
  personal: { label: 'Personal', about: 'Life, work, training and whatever else is on my mind.' },
  gamefeel: { label: 'GameFeel Bench', about: 'New models, new versions and changes to the benchmark.' },
  colorogue: { label: 'ColoRogue', about: 'Patch and build notes for the game.' },
};
const PRIVATE = /colorogue|itch\.io/i;

// ---------- markdown: headings, paragraphs, nested lists, quotes, code, tables, images, and ```bars and ```figure blocks
const inline = (s) => {
  const code = [];
  return esc(s.replace(/`([^`]+)`/g, (_, c) => `\u0000${code.push(c) - 1}\u0000`))
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(code[i])}</code>`);
};
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ```bars Caption | max      then one line per bar:  label | value | new      ("new" is optional and colours the bar)
const bars = (head, lines) => {
  const [caption, max] = head.split('|').map((x) => x.trim());
  const rows = lines.filter(Boolean).map((l) => l.split('|').map((x) => x.trim()));
  const top = Number(max) || Math.max(...rows.map((r) => Number(r[1])));
  return `<figure class="bars">${caption ? `<figcaption>${inline(caption)}</figcaption>` : ''}${rows.map(([l, v, n]) => `<div${n ? ' class="new"' : ''}><span>${inline(l)}</span><span class="meter"><i style="--w: ${((Number(v) / top) * 100).toFixed(1)}%"></i></span><em>${esc(v)}</em></div>`).join('')}</figure>`;
};
// ```figure [wide] Caption      then one line per image:  src | WIDTHxHEIGHT | alt text
// Each image links to its full-size file. "wide" lets the figure run the full width of the article, past the text column.
const figure = (head, lines) => {
  const wide = /^wide\b/.test(head);
  const caption = head.replace(/^wide\b\s*/, '');
  const imgs = lines.filter(Boolean).map((l) => {
    const [src, size, ...alt] = l.split('|').map((x) => x.trim());
    const [w, h] = (size || '').split('x').map(Number);
    if (!src || !w || !h || !alt.join('|')) throw new Error(`figure line needs src | WIDTHxHEIGHT | alt: ${l}`);
    return `<a href="${esc(src)}"><img src="${esc(src)}" width="${w}" height="${h}" alt="${esc(alt.join('|'))}" loading="lazy" decoding="async"></a>`;
  });
  return `<figure class="fig${wide ? ' wide' : ''}">${imgs.join('')}${caption ? `<figcaption>${inline(caption)}</figcaption>` : ''}</figure>`;
};
const list = (lines) => {
  const tag = /^\s*\d+\./.test(lines[0]) ? 'ol' : 'ul';
  const pad = lines[0].match(/^\s*/)[0].length;
  const items = [];
  for (const l of lines) {
    const m = l.match(/^(\s*)(?:[-*]|\d+\.)\s+(.*)$/);
    if (m && m[1].length <= pad) items.push({ text: m[2], sub: [] });
    else if (m) items.at(-1).sub.push(l);
    else if (items.at(-1).sub.length) items.at(-1).sub.push(l);
    else items.at(-1).text += ` ${l.trim()}`;
  }
  return `<${tag}>${items.map((i) => `<li>${inline(i.text)}${i.sub.length ? list(i.sub) : ''}</li>`).join('')}</${tag}>`;
};
const render = (src) => {
  const toc = [];
  const out = [];
  const L = src.replace(/\r/g, '').split('\n');
  for (let i = 0; i < L.length;) {
    const l = L[i];
    const take = (test) => { const a = []; while (i < L.length && test(L[i])) a.push(L[i++]); return a; };
    if (!l.trim()) { i++; continue; }
    const fence = l.match(/^```(\w*)\s*(.*)$/);
    if (fence) {
      i++;
      const body = take((x) => !x.startsWith('```'));
      i++;
      out.push(fence[1] === 'bars' ? bars(fence[2], body) : fence[1] === 'figure' ? figure(fence[2], body) : `<pre><code>${esc(body.join('\n'))}</code></pre>`);
    } else if (/^#{2,4}\s/.test(l)) {
      const [, h, t] = l.match(/^(#+)\s+(.*)$/);
      let id = slugify(t);
      while (toc.some((x) => x.id === id)) id += '-2';
      if (h.length === 2) toc.push({ id, t });
      out.push(`<h${h.length} id="${id}">${inline(t)}</h${h.length}>`);
      i++;
    } else if (/^\s*(?:[-*]|\d+\.)\s+/.test(l)) out.push(list(take((x) => /^\s*(?:[-*]|\d+\.)\s+/.test(x) || /^\s{2,}\S/.test(x))));
    else if (/^>\s?/.test(l)) out.push(`<blockquote>${take((x) => /^>/.test(x)).map((x) => `<p>${inline(x.replace(/^>\s?/, ''))}</p>`).join('')}</blockquote>`);
    else if (/^\|/.test(l)) {
      const rows = take((x) => /^\|/.test(x)).filter((x) => !/^\|[\s:|-]+\|$/.test(x)).map((x) => x.replace(/^\||\|\s*$/g, '').split('|').map((c) => inline(c.trim())));
      out.push(`<div class="table-wrap"><table><thead><tr>${rows[0].map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else out.push(`<p>${inline(take((x) => x.trim() && !/^(#{2,4}\s|```|>|\||\s*[-*]\s)/.test(x)).join(' '))}</p>`);
  }
  return { html: out.join('\n'), toc };
};

// ---------- posts
const read = (file) => {
  const raw = fs.readFileSync(path.join(ROOT, 'posts', file), 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: no front matter`);
  const f = Object.fromEntries(m[1].split('\n').filter(Boolean).map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
  if (!f.title || !/^\d{4}-\d\d-\d\d$/.test(f.date || '') || !CATS[f.category] || !f.summary) throw new Error(`${file}: needs title, date (YYYY-MM-DD), category (${Object.keys(CATS).join(', ')}) and summary`);
  if (/[–—]/.test(raw)) throw new Error(`${file}: has an en or em dash`);
  const { html, toc } = render(m[2]);
  return { ...f, slug: file.replace(/^\d{4}-\d\d-\d\d-/, '').replace(/\.md$/, ''), html, toc, raw, label: CATS[f.category].label, mins: Math.max(1, Math.round(m[2].split(/\s+/).length / 220)) };
};
const all = fs.readdirSync(path.join(ROOT, 'posts')).filter((f) => f.endsWith('.md') && !f.startsWith('_')).map(read)
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
if (new Set(all.map((p) => p.slug)).size !== all.length) throw new Error('Two posts share a slug');

const day = (iso, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
const row = (p, href, h = 'h3') => `<li class="post-row" data-cat="${p.category}" data-search="${esc(`${p.title} ${p.summary} ${p.label}`.toLowerCase())}"><a href="${href}${p.slug}/"><time datetime="${p.date}">${day(p.date)}</time><div class="body"><${h}>${esc(p.title)}</${h}><p>${esc(p.summary)}</p></div><span class="cat">${p.label}</span></a></li>`;

const rss = (posts, title, url, self) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>
<title>${esc(title)}</title><link>${url}</link><description>${esc(title)}</description><language>en</language>
<atom:link href="${url}${self}" rel="self" type="application/rss+xml"/>
${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${url}${p.slug}/</link><guid>${url}${p.slug}/</guid><pubDate>${new Date(`${p.date}T12:00:00Z`).toUTCString()}</pubDate><category>${esc(p.label)}</category><description>${esc(p.summary)}</description><content:encoded><![CDATA[${p.html.replace(/(src|href)="\//g, `$1="${SITE}/`).replace(/]]>/g, ']]&gt;')}]]></content:encoded></item>`).join('\n')}
</channel></rss>
`;

const build = (dir, posts, cats) => {
  const out = path.join(ROOT, dir, 'newsletter');
  const url = `${SITE}/${dir}/newsletter/`;
  const work = dir !== 'personal';
  fs.mkdirSync(out, { recursive: true });
  // Nothing is deleted here: a folder whose post is gone is only reported, so remove it by hand.
  const stale = fs.readdirSync(out, { withFileTypes: true }).filter((d) => d.isDirectory() && !posts.some((p) => p.slug === d.name)).map((d) => d.name);
  if (stale.length) console.warn(`${dir}/newsletter has folders with no post: ${stale.join(', ')}`);
  const write = (f, s) => {
    if (work && PRIVATE.test(s)) throw new Error(`${dir}/newsletter/${f} names ColoRogue`);
    fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true });
    fs.writeFileSync(path.join(out, f), s);
  };
  const paths = (up) => ({ home: `${up}`, base: up, assets: work ? `${up}../personal/` : up, lifting: `${up}lifting/` });
  const feedList = [['all', 'Everything', 'feed.xml'], ...cats.map((c) => [c, CATS[c].label, `${c}.xml`])];
  const count = (c) => posts.filter((p) => c === 'all' || p.category === c).length;

  write('index.html', page({
    ...paths('../'), title: 'Newsletter, Cservid Zsombor', description: `Posts by Cservid Zsombor: ${cats.map((c) => CATS[c].label).join(', ')}.`, url, current: 'newsletter',
    feeds: feedList.map(([, t, f]) => `\n  <link rel="alternate" type="application/rss+xml" title="${t}" href="${f}">`).join(''),
    foot: '<a href="../">Main page</a> · <a href="#subscribe">Subscribe</a>',
    scripts: `\n  <script src="${paths('../').assets}assets/news.js?v=${V}" defer></script>`,
    body: `    <section class="news-head" aria-labelledby="news-title">
      <h1 id="news-title">Newsletter</h1>
      <p class="lede">${work ? 'Personal posts and every update to GameFeel Bench.' : 'Personal posts, every update to GameFeel Bench, and ColoRogue build notes.'} Pick a category or read it all.</p>
    </section>

    <div class="cats" role="group" aria-label="Category">
      ${[['all', 'Everything'], ...cats.map((c) => [c, CATS[c].label])].map(([c, t]) => `<button type="button" data-cat="${c}" aria-pressed="${c === 'all'}"><b>${t}</b><span class="num">${count(c)}</span></button>`).join('\n      ')}
    </div>
    <div class="news-tools">
      <p class="small" id="news-count" aria-live="polite">${posts.length} posts</p>
      <label class="field"><span class="sr-only">Search posts</span><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="5.6"/><path d="m13.4 13.4 4 4"/></svg><input type="search" id="news-search" placeholder="Search posts" autocomplete="off"></label>
    </div>
    <ul class="posts" id="posts">
      ${posts.map((p) => row(p, '', 'h2')).join('\n      ')}
    </ul>
    <p class="empty" id="news-empty" hidden></p>

    <section class="block subscribe" id="subscribe" aria-labelledby="sub-title">
      <header>
        <h2 id="sub-title">Subscribe</h2>
        <p class="lede" style="font-size: 17px">Add a feed to any RSS reader. Take everything, or only the category you want.</p>
      </header>
      <div>
        ${feedList.map(([c, t, f]) => `<div class="feed-row" data-cat="${c}"><span class="cat">${t}</span><code data-value>${url}${f}</code><button class="btn btn-sm" type="button" data-copy="${url}${f}" aria-label="Copy the ${t} feed address">Copy</button></div>`).join('\n        ')}
      </div>
    </section>`,
  }));

  posts.forEach((p) => {
    const same = posts.filter((x) => x.category === p.category);
    const i = same.indexOf(p);
    const [newer, older] = [same[i - 1], same[i + 1]];
    write(`${p.slug}/index.html`, page({
      ...paths('../../'), title: `${p.title}, Cservid Zsombor`, description: p.summary, url: `${url}${p.slug}/`, current: 'newsletter',
      feeds: `\n  <link rel="alternate" type="application/rss+xml" title="${p.label}" href="../${p.category}.xml">`,
      foot: '<a href="../">All posts</a> · <a href="../../">Main page</a>',
      body: `    <article class="article" data-cat="${p.category}">
      <header>
        <a class="cat" href="../?c=${p.category}">${p.label}</a>
        <h1>${esc(p.title)}</h1>
        <p class="meta"><time datetime="${p.date}">${day(p.date, { day: 'numeric', month: 'long', year: 'numeric' })}</time>, ${p.mins} min read</p>
      </header>
      <div class="prose">
${p.html}
      </div>
      ${p.toc.length > 2 ? `<nav class="toc" aria-label="In this post">${p.toc.map((t) => `<a href="#${t.id}">${esc(t.t)}</a>`).join('')}</nav>` : ''}
      <nav class="post-end" aria-label="More in ${p.label}">
        ${older ? `<a href="../${older.slug}/"><span class="small">Older</span><b>${esc(older.title)}</b></a>` : '<span></span>'}
        ${newer ? `<a href="../${newer.slug}/"><span class="small">Newer</span><b>${esc(newer.title)}</b></a>` : '<span></span>'}
      </nav>
    </article>`,
    }));
  });
  write('posts.json', JSON.stringify(posts.map(({ slug, title, date, category, label, summary }) => ({ slug, title, date, category, label, summary })), null, 1));
  write('feed.xml', rss(posts, 'Cservid Zsombor, newsletter', url, 'feed.xml'));
  cats.forEach((c) => write(`${c}.xml`, rss(posts.filter((p) => p.category === c), `Cservid Zsombor, ${CATS[c].label}`, url, `${c}.xml`)));

  // latest posts on the main page
  const home = path.join(ROOT, dir, 'index.html');
  const src = fs.readFileSync(home, 'utf8');
  const next = src.replace(/(<!-- posts:start -->)[\s\S]*?(<!-- posts:end -->)/, (_, a, b) => `${a}\n        <ul class="posts" style="margin: 0">\n          ${posts.slice(0, 4).map((p) => row(p, 'newsletter/')).join('\n          ')}\n        </ul>\n${b}`);
  if (!next.includes('post-row')) throw new Error(`${dir}/index.html: no posts:start block`);
  if (work && PRIVATE.test(next)) throw new Error(`${dir}/index.html names ColoRogue`);
  fs.writeFileSync(home, next);
  console.log(`${dir}/newsletter: ${posts.length} posts (${cats.map((c) => `${c} ${count(c)}`).join(', ')})`);
};

build('personal', all, Object.keys(CATS));
build('personal-work', all.filter((p) => p.category !== 'colorogue' && !PRIVATE.test(p.raw)), ['personal', 'gamefeel']);
