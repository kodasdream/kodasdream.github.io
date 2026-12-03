// Lifting page: body-part filter, search and column sorting.
(() => {
  const body = document.querySelector('.lift-table tbody');
  const rows = [...body.rows];
  const search = document.getElementById('lift-search');
  const parts = [...document.querySelectorAll('[data-filter]')];
  let part = 'all';
  const apply = () => {
    const q = search.value.trim().toLowerCase();
    let n = 0;
    rows.forEach((r) => {
      r.hidden = !((part === 'all' || r.dataset.part === part) && (!q || r.dataset.search.includes(q)));
      if (!r.hidden) n += 1;
    });
    document.getElementById('lift-count').textContent = `${n} ${n === 1 ? 'lift' : 'lifts'} shown`;
  };
  parts.forEach((b) => b.addEventListener('click', () => {
    part = b.dataset.filter;
    parts.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    apply();
  }));
  search.addEventListener('input', apply);
  document.querySelectorAll('[data-sort]').forEach((b) => b.addEventListener('click', () => {
    const th = b.parentElement;
    const k = b.dataset.sort;
    const was = th.getAttribute('aria-sort');
    const down = was ? was === 'ascending' : k !== 'name';
    document.querySelectorAll('.lift-table th').forEach((t) => t.removeAttribute('aria-sort'));
    th.setAttribute('aria-sort', down ? 'descending' : 'ascending');
    rows.sort((a, c) => (k === 'name' ? a.dataset.name.localeCompare(c.dataset.name) : a.dataset[k] - c.dataset[k]) * (down ? -1 : 1));
    body.append(...rows);
  }));
})();
