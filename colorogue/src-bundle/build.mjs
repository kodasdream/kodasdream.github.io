// Builds the whole page: js/game-render.js (the game's own drawing code) and index.html. Run from anywhere:
//   node src-bundle/build.mjs
// It reads the game repository (and uses its esbuild); nothing is written there.
import { build } from '/home/desktop/ColoRogue-Claude/node_modules/esbuild/lib/main.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const GAME_SRC = '/home/desktop/ColoRogue-Claude/src';
const NEWSLETTER = '/home/desktop/kodasdream.github.io/personal/newsletter/posts.json';

// Modules the site does not ship: dev-only sample data, networking, the credits photographs, players' stats
// files, the translations and the Chinese font (pointed at one the bundle already has).
const stub = (f) => path.join(here, 'stubs', f);
const STUBS = [
  [/(^|\/)dev\/samplestats$/, stub('samplestats.ts')],
  [/(^|\/)net\/match$/, stub('net-match.ts')],
  [/(^|\/)net\/client$/, stub('net-client.ts')],
  [/(^|\/)ui\/credits$/, stub('credits.ts')],
  [/locale\/(hu|pl|zh)\.json$/, stub('locale.json')],
  [/NotoSansSC-game\.woff2$/, GAME_SRC + '/assets/UbuntuSansMono-600.woff2'],
  [/(^|\/)\.\/playerdata$|(^|\/)core\/playerdata$/, stub('playerdata.ts')],
];
const plugins = [{
  name: 'site-stubs',
  setup(b) {
    b.onResolve({ filter: /.*/ }, (a) => {
      if (!a.resolveDir.startsWith(GAME_SRC)) return undefined;
      for (const [re, file] of STUBS) if (re.test(a.path)) return { path: file };
      return undefined;
    });
  },
}];
const media = (to) => Object.fromEntries([...['.webp', '.png', '.jpg', '.woff2'].map((x) => [x, to]), ['.ogg', 'empty'], ['.mp3', 'empty'], ['.wav', 'empty']]);

const out = path.join(root, 'js', 'game-render.js');
const r = await build({ entryPoints: [path.join(here, 'entry.ts')], outfile: out, bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none', charset: 'utf8', loader: media('dataurl'), plugins, metafile: true, logLevel: 'warning' });
for (const [k, v] of Object.entries(Object.values(r.metafile.outputs)[0].inputs).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).slice(0, 10)) console.log((v.bytesInOutput / 1024).toFixed(0).padStart(6), k.replace(/^.*ColoRogue-Claude/, 'game'));
// Anything on this list must come from stubs/. core/playerdata/leaderboard.json is the leaderboard the page shows; players.json is the private one.
const inputs = Object.keys(r.metafile.inputs);
const leaked = inputs.filter((p) => /playerdata|samplestats|credits|\/net\/|locale\/.*\.json|NotoSansSC|\/dev\//.test(p) && !/src-bundle\/stubs\/|(^|\/)stubs\//.test(p) && !p.endsWith('core/playerdata/leaderboard.json'));
if (leaked.length) throw new Error(`private modules in the bundle: ${leaked.join(', ')}`);
console.log(`js/game-render.js: ${(fs.statSync(out).size / 1024).toFixed(0)} KiB from ${inputs.length} modules, none of the private ones`);

/* The game's facts, read from the game itself */
const facts = await build({
  stdin: {
    contents: `
      import { BOARDS } from '${GAME_SRC}/core/boards';
      import { LEADERBOARD, LEADERBOARD_MIN_LOG10, scoreLog10 } from '${GAME_SRC}/core/leaderboard';
      import { targetBigForRound, log10TargetForRound } from '${GAME_SRC}/core/balance';
      import { scoreText } from '${GAME_SRC}/core/format';
      export { PALETTE as palette } from '${GAME_SRC}/render/palette';
      export const boards = BOARDS.map((b) => ({ id: b.id, name: b.name, blurb: b.blurb, detail: b.detail }));
      export const runs = LEADERBOARD.map((r, i) => ({ i, player: r.player, board: BOARDS.find((b) => b.id === r.boardId).name, mode: r.difficulty === 'hardcore' ? 'Hardcore' : 'Normal', round: r.round, score: r.score, log: scoreLog10(r.score), tiles: !!r.tiles }))
        .filter((r) => r.tiles && r.log > LEADERBOARD_MIN_LOG10).sort((a, b) => b.round - a.round || b.log - a.log);
      export const targets = Array.from({ length: 127 }, (_, i) => ({ n: i + 1, text: scoreText(targetBigForRound(i + 1)), log: log10TargetForRound(i + 1) }));`,
    resolveDir: GAME_SRC,
    loader: 'ts',
  },
  bundle: true, write: false, format: 'esm', platform: 'node', target: 'es2022', logLevel: 'warning', loader: media('empty'), plugins,
});
const game = await import(`data:text/javascript;base64,${Buffer.from(facts.outputFiles[0].text).toString('base64')}`);

/* The build notes written into the page are only the fallback: js/site.js reads the newest ones */
const posts = JSON.parse(fs.readFileSync(NEWSLETTER, 'utf8')).filter((p) => p.category === 'colorogue').slice(0, 4);
const copy = JSON.parse(fs.readFileSync(path.join(here, 'copy.json'), 'utf8'));
const { default: page } = await import('./page.mjs');
const html = page({
  ...game,
  ...copy,
  boat: fs.readFileSync(path.join(here, 'boat.svg'), 'utf8').trim(),
  lighthouse: fs.readFileSync(path.join(here, 'lighthouse.svg'), 'utf8').trim(),
  builds: posts.map((p) => ({ ...p, href: `/personal/newsletter/${p.slug}/`, when: new Date(p.date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) })),
  links: { play: 'https://fog455.itch.io/colorogue', discord: 'https://discord.gg/y36dCe4mAJ', mail: 'cservidzsombor@gmail.com', handle: 'pusztitopako47', notes: '/personal/newsletter/?c=colorogue' },
  esc: (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'),
  json: (o) => JSON.stringify(o).replace(/</g, '\\u003c'),
});
if (/[–—]/.test(html)) throw new Error(`a long dash in the page: ${html.match(/.{30}[–—].{30}/s)?.[0]}`);
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log(`index.html: ${(html.length / 1024).toFixed(0)} KiB, ${game.boards.length} boards, ${game.runs.length} runs`);
