// GameFeel Bench on the main page: live from the public CSV on the same domain, or the copy in assets/gf/.
(async () => {
  const box = document.getElementById('gf');
  if (!box) return;
  const here = new URL('.', document.currentScript?.src || document.querySelector('script[src*="gf.js"]').src);
  const LIVE = '/gamefeel-benchmark/data/';
  const load = async (b) => Promise.all(['gamefeelbench.csv', 'labs.csv', 'meta.json'].map(async (f) => {
    const r = await fetch(b + f);
    if (!r.ok) throw new Error(f);
    return r.text();
  }));
  let raw;
  let live = true;
  try { raw = await load(LIVE); } catch {
    live = false;
    try { raw = await load(`${here}gf/`); } catch { box.querySelector('.gf-note').textContent = 'The chart data could not be loaded. The full leaderboard is on the GameFeel Bench site.'; return; }
  }
  const parse = (t) => {
    const rows = [];
    let row = [], cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const h = rows.shift();
    return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ''])));
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const n = (v) => (v === '' || v == null ? null : Number(v));
  const labs = Object.fromEntries(parse(raw[1]).map((l) => [l.lab_key, l.colour]));
  const meta = JSON.parse(raw[2]);
  // The benchmark site leaves this swarm out by default, so this page does too.
  const data = parse(raw[0]).filter((d) => d.model !== 'gpt-6-astra-pro');
  const METRICS = [['avg', 'Overall'], ['create', 'Create'], ['bugfix', 'Debugging'], ['gamefeel', 'Gamefeel'], ['ideas', 'Ideas'], ['visuals', 'Visuals'], ['audio', 'Audio'], ['re_combined', 'Reverse-eval']];
  const state = { m: 'avg', v: 'score' };
  const stage = box.querySelector('.gf-stage');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const old = (d) => (d.re_legacy && (state.m === 'avg' || state.m === 're_combined') ? '†' : '');
  const warn = (d) => (/qoduck|qohawk/i.test(d.model) ? ' <svg class="warn" viewBox="0 0 24 22" role="img" aria-label="Flagged result"><path d="M12 1 23 21H1Z" fill="none" stroke="#f08c00" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 8v6M12 16.6v1.6" stroke="#f08c00" stroke-width="2.4"/></svg>' : '');
  const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(2));
  const tint = (d) => {
    const c = labs[d.lab_key] || '#5A6478';
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    return document.documentElement.dataset.theme === 'dark' && r * .3 + g * .59 + b * .11 < 60 ? '#d2d2d2' : c;
  };
  const best = () => {
    const by = new Map();
    for (const d of data) { const v = n(d[state.m]); if (v != null && !(by.has(d.model) && n(by.get(d.model)[state.m]) >= v)) by.set(d.model, d); }
    return [...by.values()].sort((a, b) => n(b[state.m]) - n(a[state.m]));
  };

  const scores = () => {
    const top = best().slice(0, 10);
    const max = n(top[0][state.m]);
    const was = new Map([...stage.querySelectorAll('[data-k]')].map((e) => [e.dataset.k, e.getBoundingClientRect()]));
    stage.innerHTML = `<ol class="gf-cols">${top.map((d) => `<li data-k="${esc(d.model)}" style="--v:${(n(d[state.m]) / max).toFixed(4)};--tint:${tint(d)}"><div class="track"><span class="val num">${fmt(n(d[state.m]))}</span><i></i></div><span class="who">${esc(d.model)}${old(d)}${warn(d)}<small>${esc(d.effort)}</small></span></li>`).join('')}</ol>`;
    if (calm) return;
    stage.querySelectorAll('[data-k]').forEach((e) => {
      const a = was.get(e.dataset.k);
      const b = e.getBoundingClientRect();
      if (a) e.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.7,.2,1)' });
      else e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    });
  };

  const price = () => {
    const pts = data.filter((d) => n(d[state.m]) != null && n(d.price_per_task_usd) != null).map((d) => ({ d, p: Math.max(.02, n(d.price_per_task_usd)), s: n(d[state.m]) }));
    const W = 1040, H = 420, l = 44, r = 20, t = 18, b = 46;
    const lo = Math.log(.016), hi = Math.log(Math.max(...pts.map((q) => q.p)) * 1.25);
    const step = Math.max(...pts.map((q) => q.s)) > 40 ? 10 : 5;
    const top = Math.ceil((Math.max(...pts.map((q) => q.s)) + 1) / step) * step;
    const x = (p) => l + ((Math.log(p) - lo) / (hi - lo)) * (W - l - r);
    const y = (s) => t + (1 - s / top) * (H - t - b);
    const front = [];
    let m = -1;
    [...pts].sort((a, c) => a.p - c.p || c.s - a.s).forEach((q) => { if (q.s > m) { front.push(q); m = q.s; } });
    const ticks = [.02, .05, .1, .2, .5, 1, 2, 5, 10].filter((p) => Math.log(p) < hi);
    let g = '';
    for (let s = 0; s <= top; s += step) g += `<line class="grid" x1="${l}" x2="${W - r}" y1="${y(s)}" y2="${y(s)}"/><text x="${l - 10}" y="${y(s) + 4}" text-anchor="end">${s}</text>`;
    g += ticks.map((p) => `<text x="${x(p)}" y="${H - 20}" text-anchor="middle">$${p}</text>`).join('');
    g += `<text x="${W - r}" y="${H - 1}" text-anchor="end">price per task, log scale</text>`;
    g += `<path class="front" d="M${front.map((q) => `${x(q.p).toFixed(1)} ${y(q.s).toFixed(1)}`).join('L')}L${W - r} ${y(m).toFixed(1)}"/>`;
    g += pts.map((q, i) => `<circle data-i="${i}" tabindex="0" role="img" aria-label="${esc(`${q.d.model} ${q.d.effort}: ${fmt(q.s)} at $${q.d.price_per_task_usd} per task`)}" cx="${x(q.p).toFixed(1)}" cy="${y(q.s).toFixed(1)}" r="${front.includes(q) ? 8 : 6}" fill="${tint(q.d)}"/>`).join('');
    stage.innerHTML = `<div class="gf-scroll"><svg class="gf-plot" viewBox="0 0 ${W} ${H}" aria-label="Score against price per task">${g}</svg></div><div class="gf-tip" hidden></div>`;
    const tip = stage.querySelector('.gf-tip');
    const show = (e) => {
      const c = e.target.closest('circle');
      if (!c) { tip.hidden = true; return; }
      const q = pts[c.dataset.i];
      const a = c.getBoundingClientRect(), s = stage.getBoundingClientRect();
      tip.innerHTML = `<b>${esc(q.d.model)}${old(q.d)}</b> ${esc(q.d.effort)}<br>${fmt(q.s)} points, ${n(q.d.price_per_task_usd) ? `$${q.d.price_per_task_usd} per task` : 'free'}`;
      tip.hidden = false;
      const half = tip.offsetWidth / 2;
      tip.style.left = `${Math.min(Math.max(a.left - s.left + a.width / 2, half), s.width - half)}px`;
      tip.style.top = `${a.top - s.top}px`;
    };
    hover = show;
    leave = () => { tip.hidden = true; };
  };

  let hover = null, leave = null;
  ['pointerover', 'focusin'].forEach((t) => stage.addEventListener(t, (e) => hover?.(e)));
  ['pointerleave', 'focusout'].forEach((t) => stage.addEventListener(t, () => leave?.()));

  const draw = () => {
    hover = leave = null;
    (state.v === 'score' ? scores : price)();
    box.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === state.m));
    box.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === state.v));
    const dag = (state.v === 'score' ? best().slice(0, 10) : data.filter((d) => n(d[state.m]) != null)).some((d) => old(d));
    box.querySelector('.gf-note').textContent = `${state.v === 'score' ? 'Top 10, each model once at its best effort.' : 'Every priced entry. The line joins the models nothing else beats on both price and score. Free models sit at $0.02.'} ${live ? 'Live from' : 'Saved copy of'} the public CSV, ${meta.standard}, updated ${meta.updated.slice(0, 10)}.${dag ? ' † Uses an older reverse-evaluation run.' : ''}`;
  };
  box.querySelector('.gf-metrics').innerHTML = METRICS.map(([k, t]) => `<button type="button" data-m="${k}">${t}</button>`).join('');
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.m) state.m = b.dataset.m;
    if (b.dataset.v) state.v = b.dataset.v;
    draw();
  });
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  document.querySelectorAll('[data-gf="standard"]').forEach((e) => { e.textContent = meta.standard; });
  draw();
})();
