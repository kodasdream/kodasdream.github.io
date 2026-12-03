// Turns a ColoRogue build changelog into a newsletter post: node tools/draft-colorogue.mjs 9948 ["Title"] ["Summary"]
// Leaves out the "Tested" section (internal checks). Read the result before publishing: personal-work/ never shows it.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GAME = process.env.COLOROGUE_DIR || '/home/desktop/ColoRogue-Claude';
const [build, title, summary] = process.argv.slice(2);
if (!/^\d{4}$/.test(build || '')) { console.error('Usage: node tools/draft-colorogue.mjs <build> ["Title"] ["Summary"]'); process.exit(1); }
const src = fs.readFileSync(path.join(GAME, 'changelog', `changelog-${build}.md`), 'utf8');
const date = execFileSync('git', ['-C', GAME, 'log', '-1', '--format=%ad', '--date=short', `--grep=^Build ${build}`, 'build-9673'], { encoding: 'utf8' }).trim() || new Date().toISOString().slice(0, 10);
const body = src.replace(/^# .*\n+/, '').replace(/\n## Tested[\s\S]*?(?=\n## |$)/, '').trim();
if (/journey/i.test(body)) console.warn('WARNING: the changelog mentions Journey, which is held back.');
const file = path.join(ROOT, 'posts', `${date}-colorogue-build-${build}.md`);
if (fs.existsSync(file)) { console.error(`${file} already exists`); process.exit(1); }
fs.writeFileSync(file, `---\ntitle: ${title || `ColoRogue build ${build}`}\ndate: ${date}\ncategory: colorogue\nsummary: ${summary || `What changed in build ${build}.`}\n---\n${body}\n`);
console.log(`Wrote ${path.relative(ROOT, file)}`);
