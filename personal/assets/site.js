// Shared by every page: theme, jump dialog, copy buttons, nav state, the tile monogram.
(() => {
  const root = document.documentElement;
  const base = root.dataset.base || '';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ---- theme (the inline script in <head> sets it before paint)
  document.getElementById('theme')?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
  });

  // ---- header line once the page has scrolled
  const bar = document.querySelector('.topbar');
  const onScroll = () => bar?.classList.toggle('stuck', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- copy buttons, selecting the text when the clipboard is blocked
  $$('[data-copy]').forEach((b) => {
    const label = b.textContent;
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = 'Copied';
      } catch {
        const r = document.createRange();
        r.selectNodeContents(b.parentElement.querySelector('[data-value]') || b.previousElementSibling);
        const s = getSelection();
        s.removeAllRanges();
        s.addRange(r);
        b.textContent = 'Selected';
      }
      setTimeout(() => { b.textContent = label; }, 1600);
    });
  });

  // ---- nav: mark the section in view (main page) or the heading in view (posts)
  const spy = $$('.nav a[href^="#"], .toc a').map((a) => ({ a, el: document.getElementById(decodeURIComponent(a.hash.slice(1))) })).filter((x) => x.el);
  if (spy.length) {
    const mark = () => {
      const end = innerHeight + scrollY >= root.scrollHeight - 24;
      let on = null;
      for (const x of spy) if (x.el.getBoundingClientRect().top <= 140) on = x;
      if (end) on = spy[spy.length - 1];
      spy.forEach((x) => (x === on ? x.a.setAttribute('aria-current', 'true') : x.a.removeAttribute('aria-current')));
    };
    addEventListener('scroll', mark, { passive: true });
    addEventListener('resize', mark, { passive: true });
    mark();
  }

  // ---- jump dialog: every section and page, plus posts. Opens with / or Ctrl+K, and is the menu on phones.
  const openers = $$('[data-jump-open]');
  if (openers.length) {
    const dlg = document.createElement('dialog');
    dlg.className = 'jump';
    dlg.setAttribute('aria-label', 'Jump to a page, section or post');
    dlg.innerHTML = '<label class="field"><span class="sr-only">Search the site</span><input type="search" placeholder="Jump to a page, section or post" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="jump-list"></label><ul id="jump-list" role="listbox"></ul><p class="none" hidden>Nothing matches that.</p>';
    document.body.append(dlg);
    const input = dlg.querySelector('input');
    const list = dlg.querySelector('ul');
    const items = $$('.nav a').map((a) => ({ t: a.textContent.trim(), k: a.getAttribute('href').startsWith('#') ? 'Section' : 'Page', u: a.getAttribute('href') }));
    let posts = null;
    let sel = 0;
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      const hit = [...items, ...(posts || [])].filter((i) => !q || `${i.t} ${i.k}`.toLowerCase().includes(q)).slice(0, 40);
      sel = Math.max(0, Math.min(sel, hit.length - 1));
      list.innerHTML = hit.map((i, n) => `<li role="option" aria-selected="${n === sel}"><a href="${esc(i.u)}">${esc(i.t)}<span>${esc(i.k)}</span></a></li>`).join('');
      dlg.querySelector('.none').hidden = hit.length > 0;
    };
    const open = async () => {
      if (dlg.open) return;
      input.value = '';
      sel = 0;
      draw();
      dlg.showModal();
      input.focus();
      if (!posts) {
        try {
          posts = (await (await fetch(`${base}newsletter/posts.json`)).json()).map((p) => ({ t: p.title, k: p.label, u: `${base}newsletter/${p.slug}/` }));
        } catch { posts = []; }
        draw();
      }
    };
    openers.forEach((b) => b.addEventListener('click', open));
    addEventListener('keydown', (e) => {
      const typing = /^(input|textarea|select)$/i.test(document.activeElement?.tagName || '');
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); open(); }
    });
    input.addEventListener('input', () => { sel = 0; draw(); });
    input.addEventListener('keydown', (e) => {
      const n = list.children.length;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = n ? (sel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n : 0;
        draw();
        list.children[sel]?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        list.children[sel]?.querySelector('a').click();
      }
    });
    list.addEventListener('click', (e) => { if (e.target.closest('a')) dlg.close(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  // ---- the monogram, CS over ZS, as an 11 by 11 field of tiles
  const field = document.getElementById('tiles');
  if (field) {
    const L = {
      C: ['01111', '10000', '10000', '10000', '01111'],
      S: ['01111', '10000', '01110', '00001', '11110'],
      Z: ['11111', '00010', '00100', '01000', '11111'],
    };
    const rows = [['C', 'S'], ['Z', 'S']].flatMap(([a, b], n) => [...L[a].map((r, i) => `${r}0${L[b][i]}`), ...(n ? [] : ['0'.repeat(11)])]);
    field.innerHTML = rows.join('').split('').map((c) => `<i${c === '1' ? ' class="on"' : ''}></i>`).join('');
    const cells = [...field.children];
    let colour = 0;
    const heat = (i, c, hold) => {
      const el = cells[i];
      if (!el) return;
      el.classList.remove('c0', 'c1', 'c2');
      el.classList.add('hot', `c${c}`);
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('hot', 'c0', 'c1', 'c2'), hold);
    };
    const at = (e) => {
      const r = field.getBoundingClientRect();
      return [Math.floor(((e.clientX - r.left) / r.width) * 11), Math.floor(((e.clientY - r.top) / r.height) * 11)];
    };
    let last = '';
    field.addEventListener('pointermove', (e) => {
      const [x, y] = at(e);
      if (x < 0 || y < 0 || x > 10 || y > 10 || `${x},${y}` === last) return;
      last = `${x},${y}`;
      heat(y * 11 + x, colour, 240);
    });
    const ripple = (x, y) => {
      colour = (colour + 1) % 3;
      const c = colour;
      for (let i = 0; i < 121; i++) {
        const d = Math.hypot((i % 11) - x, Math.floor(i / 11) - y);
        setTimeout(() => heat(i, c, calm ? 900 : 150), calm ? 0 : d * 55);
      }
    };
    field.addEventListener('click', (e) => (e.detail ? ripple(...at(e)) : ripple(5, 5)));
    if (!calm) setTimeout(() => ripple(0, 10), 350);
  }
})();
