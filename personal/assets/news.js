// Newsletter index: category and search filter. The category is kept in the address (?c=gamefeel), so it can be linked.
(() => {
  const list = document.getElementById('posts');
  const rows = [...list.children];
  const search = document.getElementById('news-search');
  const tabs = [...document.querySelectorAll('.cats button')];
  const names = Object.fromEntries(tabs.map((b) => [b.dataset.cat, b.querySelector('b').textContent]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cat = new URLSearchParams(location.search).get('c');
  if (!names[cat]) cat = 'all';

  const apply = (move) => {
    const q = search.value.trim().toLowerCase();
    const was = new Map(rows.filter((r) => !r.hidden).map((r) => [r, r.getBoundingClientRect().top]));
    let n = 0;
    rows.forEach((r) => {
      r.hidden = !((cat === 'all' || r.dataset.cat === cat) && (!q || r.dataset.search.includes(q)));
      if (!r.hidden) n += 1;
    });
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    document.getElementById('news-count').textContent = `${n} ${n === 1 ? 'post' : 'posts'}${cat === 'all' ? '' : ` in ${names[cat]}`}`;
    const empty = document.getElementById('news-empty');
    empty.hidden = n > 0;
    empty.textContent = q ? `No posts match "${search.value.trim()}".` : `No posts in ${names[cat]} yet.`;
    if (!move || calm) return;
    rows.filter((r) => !r.hidden).forEach((r) => {
      const a = was.get(r);
      if (a === undefined) r.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
      else {
        const d = a - r.getBoundingClientRect().top;
        if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
    });
  };
  tabs.forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.cat;
    history.replaceState(null, '', cat === 'all' ? location.pathname : `?c=${cat}`);
    apply(true);
  }));
  search.addEventListener('input', () => apply(true));
  apply(false);
})();
