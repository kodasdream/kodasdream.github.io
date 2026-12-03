// Builds personal/lifting/index.html from data/overview.json, a copy of the Overview page of the Strength Sheet.
// Run from the repo root: node tools/make-lifting.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, esc, V } from './shell.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { source, lifts } = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'overview.json'), 'utf8'));

// The five lifts at the top, in this order. "sheet" is the name on the Overview page.
const FEATURED = [
  { sheet: 'Leg Extensions', label: 'Leg extension' },
  { sheet: 'Squat', label: 'Squat' },
  { sheet: 'Deadlift', label: 'Deadlift' },
  { sheet: 'Flat bench', label: 'Bench press', note: 'Flat bench on the sheet' },
  { sheet: 'Overhead Press', label: 'Overhead press' },
];
const PARTS = ['Legs', 'Back', 'Chest', 'Shoulders', 'Biceps', 'Triceps', 'Forearms'];

const num = (value) => {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
};
const lb = (kg) => Math.round(kg * 2.2046226218).toLocaleString('en-GB');
const setLine = (lift) => (lift.kg === 0 ? `${lift.reps} reps, bodyweight` : `${lift.reps} × ${num(lift.kg)} kg`);
const longDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const featured = FEATURED.map((item) => {
  const lift = lifts.find((entry) => entry.sheet === item.sheet);
  if (!lift) throw new Error(`Featured lift not on the sheet: ${item.sheet}`);
  return { lift, item };
});
const featuredSheets = new Set(FEATURED.map((item) => item.sheet));
const rest = lifts
  .filter((lift) => !featuredSheets.has(lift.sheet))
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));
const partsShown = PARTS.filter((part) => rest.some((lift) => lift.part === part));

const bigCard = ({ lift, item }, index) => `
        <article class="big${index === 0 ? ' feature' : ''}">
          <h3>${esc(item.label)}</h3>
          <div>
            <p class="digits num">${num(lift.est)}</p>
            <p>kg, estimated 1RM (${lb(lift.est)} lb)</p>
            <p>Best set: ${setLine(lift)}${lift.reps === 1 ? ', a tested single' : ''}</p>
          </div>
        </article>`;

const liftRow = (lift) => `
          <tr data-part="${esc(lift.part)}" data-name="${esc(lift.name.toLowerCase())}" data-kg="${lift.kg}" data-est="${lift.est}" data-search="${esc(`${lift.name} ${lift.kind} ${lift.part}`.toLowerCase())}">
            <td>${esc(lift.name)}<small>${esc(lift.kind)}, ${esc(lift.part.toLowerCase())}</small></td>
            <td class="r">${setLine(lift)}${lift.reps === 1 ? '<small>Tested</small>' : ''}</td>
            <td class="r"><b>${num(lift.est)}</b></td>
            <td class="r hide-s">${lb(lift.est)}</td>
          </tr>`;

const filterButtons = ['all', ...partsShown]
  .map((part) => `<button type="button" data-filter="${part}" aria-pressed="${part === 'all'}">${part === 'all' ? 'All' : part}</button>`)
  .join('\n          ');

const html = (dir) => page({
  title: 'Best lifts, Cservid Zsombor',
  description: 'Best sets and estimated one-rep maxes from the Overview page of my Strength Sheet.',
  url: `https://kodasdream.github.io/${dir}/lifting/`,
  home: '../', assets: dir === 'personal' ? '../' : '../../personal/', base: '../', lifting: './', current: 'lifting',
  foot: '<a href="../">Main page</a>',
  scripts: `\n  <script src="${dir === 'personal' ? '../' : '../../personal/'}assets/lifting.js?v=${V}" defer></script>`,
  body: `    <section class="news-head" aria-labelledby="lift-title">
      <h1 id="lift-title">Best lifts</h1>
      <p class="lede">Competitive bodybuilder and powerlifter. Leg extension world record holder. These are my best sets and estimated one-rep maxes from the Overview page of my Strength Sheet.</p>
      <p class="small">${lifts.length} lifts, last changed on the sheet ${longDate(source.changed)}</p>
    </section>

    <section aria-labelledby="top-title">
      <h2 class="sr-only" id="top-title">The big five</h2>
      <div class="big-five">${featured.map(bigCard).join('')}
      </div>
      <p class="small" style="margin-top: 14px">${featured.filter(({ item }) => item.note).map(({ item }) => `${esc(item.label)}: ${esc(item.note.toLowerCase())}.`).join(' ')}</p>
    </section>

    <section class="block" id="all-lifts" aria-labelledby="all-title">
      <header class="head"><h2 id="all-title">All other lifts</h2></header>
      <div class="toolbar">
        <div class="seg filters" role="group" aria-label="Filter by body part">
          ${filterButtons}
        </div>
        <label class="field"><span class="sr-only">Search lifts</span><input type="search" id="lift-search" placeholder="Search lifts" autocomplete="off"></label>
      </div>
      <p class="small" id="lift-count" aria-live="polite">${rest.length} lifts shown</p>
      <table class="lift-table">
        <thead><tr>
          <th scope="col" aria-sort="ascending"><button type="button" data-sort="name">Lift</button></th>
          <th scope="col" class="r"><button type="button" data-sort="kg">Best set</button></th>
          <th scope="col" class="r"><button type="button" data-sort="est">Est. 1RM, kg</button></th>
          <th scope="col" class="r hide-s"><button type="button" data-sort="est">lb</button></th>
        </tr></thead>
        <tbody>${rest.map(liftRow).join('')}
        </tbody>
      </table>
    </section>

    <section class="block split" aria-labelledby="notes-title">
      <header><h2 id="notes-title">How to read these numbers</h2></header>
      <div>
        <ul class="plain">
          <li><strong>Best set</strong> is the reps and kg on the Overview page for that lift.</li>
          <li><strong>Estimated 1RM</strong> is the sheet's own figure. Most come from the Epley formula, weight × (1 + reps ÷ 30), and estimates from sets above about 12 reps tend to run high.</li>
          <li><strong>Tested</strong> means a single: squat, deadlift, triceps pushdown, French bar curl and grip.</li>
          <li><strong>Bodyweight</strong> lifts (dips, push-ups, pull-ups) use the sheet's own estimate, not added weight.</li>
        </ul>
        <p class="small" style="margin-top: 20px">Copied from the Strength Sheet on ${longDate(source.copied)}. The sheet was last changed on ${longDate(source.changed)}.</p>
      </div>
    </section>`,
});

for (const dir of ['personal', 'personal-work']) {
  fs.mkdirSync(path.join(ROOT, dir, 'lifting'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, dir, 'lifting', 'index.html'), html(dir));
}
console.log(`Wrote lifting/index.html in personal/ and personal-work/: ${featured.length} featured lifts, ${rest.length} more.`);
