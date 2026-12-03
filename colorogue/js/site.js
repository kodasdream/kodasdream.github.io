/* ColoRogue site: the header and the line take the colour of the round you are at. */
(async () => {
  const CR = window.CR;
  const $ = (id) => document.getElementById(id);
  const rounds = [...document.querySelectorAll('.r')];
  const top = document.querySelector('.top');
  const root = document.documentElement.style;
  await CR.ready;

  /* The sea drawings, in their band's own tones, painted as they come near */
  const inks = (el) => { const s = getComputedStyle(el); return [s.getPropertyValue('--sh').trim() || '#11b6d0', s.getPropertyValue('--ink').trim() || '#044d58']; };
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    const [body, ink] = inks(e.target);
    CR.sea(e.target, e.target.dataset.sea, body, ink);
  }), { rootMargin: '600px' });
  const drawSea = () => document.querySelectorAll('[data-sea]').forEach((c) => seen.observe(c));
  drawSea();
  document.querySelectorAll('.sea').forEach((b) => b.addEventListener('click', () => {
    if (CR.calm()) return;
    b.classList.add('off');
    setTimeout(() => b.classList.remove('off'), 6000);
  }));

  /* Only the bands on screen draw their piece of the line */
  const near = new Set();
  const lines = new IntersectionObserver((list) => list.forEach((e) => {
    const l = e.target.querySelector('.ln');
    l.classList.toggle('near', e.isIntersecting);
    if (e.isIntersecting) near.add(l); else near.delete(l);
  }), { rootMargin: '200px' });
  [...rounds, document.querySelector('.end')].forEach((r) => lines.observe(r));

  /* The depth strip: press or drag to go to a round */
  const depth = $('depth');
  const jump = (e) => {
    const r = depth.getBoundingClientRect();
    const n = Math.max(0, Math.min(rounds.length - 1, Math.floor(((e.clientY - r.top) / r.height) * rounds.length)));
    scrollTo({ top: rounds[n].getBoundingClientRect().top + scrollY - innerHeight * 0.5, behavior: 'instant' });
  };
  depth.addEventListener('pointerdown', (e) => { depth.setPointerCapture(e.pointerId); jump(e); });
  depth.addEventListener('pointermove', (e) => { if (depth.hasPointerCapture(e.pointerId)) jump(e); });

  /* The menu on narrow windows closes once it has been used */
  const menu = document.querySelector('.menu');
  document.addEventListener('click', (e) => { if (menu.open && (!menu.contains(e.target) || e.target.closest('a'))) menu.open = false; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });

  /* Where the hook is, is the round you are at */
  let at = null;
  let lastY = scrollY;
  let sway = 0;
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = innerHeight * 0.6;
    let lo = 0;
    let hi = rounds.length - 1;
    let found = -1;
    while (lo <= hi) {
      const m = (lo + hi) >> 1;
      const r = rounds[m].getBoundingClientRect();
      if (r.bottom <= y) lo = m + 1;
      else if (r.top > y) hi = m - 1;
      else { found = m; break; }
    }
    const past = found < 0 && lo >= rounds.length;
    const cur = found >= 0 ? rounds[found] : null;
    if (cur !== at || past || !cur) {
      at = cur;
      const s = cur ? getComputedStyle(cur) : null;
      const bg = cur ? s.getPropertyValue('--bg').trim() : past ? '#0b0d12' : '#d3f5fb';
      const ink = cur ? s.getPropertyValue('--ink').trim() : past ? '#ffffff' : '#044d58';
      root.setProperty('--hbg', bg);
      root.setProperty('--hink', ink);
      $('gn').textContent = past ? 'Round 128' : `Round ${cur ? cur.dataset.n : 1}`;
      $('gt').textContent = past ? 'killscreen' : cur ? cur.dataset.t : '30';
      $('mark').style.top = `${(past ? 1 : cur ? (cur.dataset.n - 0.5) / 127 : 0) * 100}%`;
    }
    if (!CR.calm()) {
      sway = sway * 0.7 + Math.max(-5, Math.min(5, (lastY - scrollY) * 0.05)) * 0.3;
      for (const l of near) l.style.setProperty('--sway', `${(sway * 4).toFixed(1)}deg`);
      if (Math.abs(sway) > 0.05 || lastY !== scrollY) ask();
    }
    lastY = scrollY;
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { ask(); drawSea(); icons(); km(); });
  update();

  /* Boards */
  const icons = () => document.querySelectorAll('[data-board-icon]').forEach((c) => CR.boardIcon(c, c.dataset.boardIcon));
  icons();
  const open = CR.board($('open'));
  const picks = [...document.querySelectorAll('[data-board]')];
  const pick = (id) => {
    const b = window.BOARDS.find((x) => x.id === id);
    picks.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.board === id)));
    open.show(CR.opening(id, Math.floor(Math.random() * 1e9)));
    $('open').setAttribute('aria-label', `${b.name}, its opening board`);
    $('bn').textContent = b.name;
    $('bb').textContent = b.blurb;
    $('bd').replaceChildren(...b.detail.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  };
  picks.forEach((p) => p.addEventListener('click', () => pick(p.dataset.board)));
  pick('rainbow');
  document.querySelectorAll('[data-final]').forEach((c) => CR.board(c).show(CR.final(Number(c.dataset.final))));

  /* The newest build notes come from the newsletter on the same domain. If it cannot be read, the list in the page stays. */
  fetch('/personal/newsletter/posts.json').then((r) => (r.ok ? r.json() : [])).then((posts) => {
    const mine = posts.filter((p) => p.category === 'colorogue').slice(0, 4);
    if (!mine.length) return;
    $('build-list').replaceChildren(...mine.map((p) => {
      const li = document.createElement('li');
      const a = li.appendChild(Object.assign(document.createElement('a'), { href: `/personal/newsletter/${encodeURIComponent(p.slug)}/` }));
      const when = new Date(`${p.date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      for (const [tag, text] of [['time', when], ['b', p.title], ['span', p.summary]]) a.appendChild(Object.assign(document.createElement(tag), { textContent: text }));
      return li;
    }));
  }).catch(() => {});

  /* A measured length: one zero at this size, times the digits, at 96 CSS pixels to the inch */
  const km = () => {
    const el = $('km');
    const probe = Object.assign(document.createElement('span'), { textContent: '0'.repeat(100) });
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    el.parentElement.append(probe);
    const px = probe.getBoundingClientRect().width / 100;
    probe.remove();
    el.textContent = `${((px * window.DIGITS) / 96 * 0.0254 / 1000).toFixed(1)} km`;
  };
  km();
})();
