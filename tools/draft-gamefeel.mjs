// Drafts a GameFeel Bench update from two published versions of the public CSV:
//   node tools/draft-gamefeel.mjs <from-commit> [to-commit] ["Title"] ["Summary"]      (commits of the gamefeel-benchmark site repo)
// Lists the new entries with their scores and where they land. Every number comes from the CSV. Add your own words, then build.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = process.env.GAMEFEEL_SITE || '/home/desktop/TheGameFeelBench/site';
const [from, to = 'HEAD', title, summary] = process.argv.slice(2);
if (!from) { console.error('Usage: node tools/draft-gamefeel.mjs <from-commit> [to-commit] ["Title"] ["Summary"]'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', SITE, ...a], { encoding: 'utf8' });
const csv = (c) => {
  const [h, ...rows] = git('show', `${c}:data/gamefeelbench.csv`).trim().split(/\r?\n/).map((l) => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"')));
  return rows.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ''])));
};
const key = (d) => `${d.model} ${d.effort}`.trim();
const a = new Map(csv(from).map((d) => [key(d), d]));
const b = csv(to).filter((d) => d.model !== 'gpt-6-astra-pro');   // left out by default on the site
const fresh = b.filter((d) => !a.has(key(d)));
const date = git('show', '-s', '--format=%cs', to).trim();
const version = JSON.parse(git('show', `${to}:data/meta.json`)).standard;
const COLS = [['create', 'Create'], ['bugfix', 'Debugging'], ['gamefeel', 'Gamefeel'], ['ideas', 'Ideas'], ['visuals', 'Visuals'], ['audio', 'Audio'], ['re_combined', 'RE'], ['avg', 'Overall']];
const full = b.filter((d) => d.avg).sort((x, y) => y.avg - x.avg);
const seen = new Set();
const best = full.filter((d) => !seen.has(d.model) && seen.add(d.model)).slice(0, 8);
const num = (v) => (v === '' ? 'not scored' : String(Math.round(Number(v) * 100) / 100));
let out = '';
if (fresh.length) {
  out += `## New on the board\n\n| Model | ${COLS.map((c) => c[1]).join(' | ')} |\n|---|${COLS.map(() => '---').join('|')}|\n`;
  out += fresh.map((d) => `| ${key(d)} | ${COLS.map(([k]) => (d[k] === '' ? '' : num(d[k]))).join(' | ')} |`).join('\n');
  out += `\n\nAn empty cell means that section has not been scored.\n\n`;
}
if (best.length) out += `## Where it stands\n\n\`\`\`bars Overall score, ${version}, each model at its best effort\n${best.map((d) => `${key(d)} | ${num(d.avg)}${fresh.includes(d) ? ' | new' : ''}`).join('\n')}\n\`\`\`\n\n`;
out += `The full tables and charts are on the [GameFeel Bench site](https://kodasdream.github.io/gamefeel-benchmark/), and the data is public as [CSV](https://github.com/kodasdream/gamefeel-benchmark).\n`;
const names = fresh.map(key).join(', ');
const t = title || (names ? `New on GameFeel Bench: ${names}` : `GameFeel Bench update, ${date}`);
const file = path.join(ROOT, 'posts', `${date}-${t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '')}.md`);
if (fs.existsSync(file)) { console.error(`${file} already exists`); process.exit(1); }
fs.writeFileSync(file, `---\ntitle: ${t}\ndate: ${date}\ncategory: gamefeel\nsummary: ${summary || `${fresh.length} new ${fresh.length === 1 ? 'entry' : 'entries'} on ${version}.`}\n---\n${out}`);
console.log(`Wrote ${path.relative(ROOT, file)} (${fresh.length} new)`);
const gone = [...a.keys()].filter((k) => !b.some((d) => key(d) === k));
if (gone.length && fresh.length) console.warn(`CHECK: no longer in the data: ${gone.join(', ')}. If one was renamed, take the new name out of the "new" table.`);
