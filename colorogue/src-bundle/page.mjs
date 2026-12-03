// One band of flat colour for every three rounds: the fourteen hues in their pale tone, then their full tone, then their deep one.
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const V = 6; // bump when css/site.css, js/site.js or js/game-render.js change

export default (d) => {
  const L = d.links;
  const hues = Object.keys(d.palette);
  // Start at the sky blues and end on the reds, so it runs from the surface to somewhere hot.
  const wheel = ['cyan', 'azure', 'indigo', 'violet', 'magenta', 'rose', 'cacao', 'gold', 'lime', 'teal', 'emerald', 'amber', 'mango', 'cherry'];
  if (wheel.length !== hues.length || hues.some((h) => !wheel.includes(h))) throw new Error('the wheel and the palette differ');
  const band = (n) => {
    const b = Math.min(41, Math.floor((n - 1) / 3));
    const p = d.palette[wheel[b % 14]];
    const bg = [p.soft, p.base, p.deep][Math.floor(b / 14)];
    const inks = b < 14 ? [p.deep, '#0b0d12'] : b < 28 ? ['#ffffff', '#0b0d12', '#000000'] : [p.soft, '#ffffff', '#000000'];
    const ink = inks.find((i) => ratio(i, bg) >= 5.2) ?? inks.slice().sort((x, y) => ratio(y, bg) - ratio(x, bg))[0];
    if (ratio(ink, bg) < 4.5) throw new Error(`round ${n}: ${ink} on ${bg} is only ${ratio(ink, bg).toFixed(2)}`);
    return { bg, ink, shade: b < 14 ? p.base : b < 28 ? p.deep : p.base };
  };
  // The game's own sea drawings, by depth. [round, drawing, distance from the right edge in vw, size]
  const life = [[4, 'bubbles', 7, 170], [7, 'scallop', 4, 150], [10, 'fish', 2, 120], [13, 'clownfish', 3, 110], [18, 'angelfish', 7, 130], [22, 'seahorse', 6, 130], [26, 'turtle', 5, 190], [33, 'jellyfish', 5, 170], [38, 'pufferfish', 2, 150], [45, 'manta', 2, 260], [53, 'squid', 7, 200], [60, 'octopus', 7, 220], [67, 'crab', 7, 230], [74, 'starfish', 7, 170], [81, 'conch', 7, 170], [88, 'trilobite', 7, 150], [95, 'anglerfish', 7, 240], [103, 'anchor', 5, 220], [111, 'compass', 3, 180], [118, 'ship_wheel', 3, 190], [124, 'ammonite', 5, 190]];

  const shots = (i) => `<figure><img src="${d.shots[i].src}" width="1440" height="900" loading="lazy" alt="${d.shots[i].alt}"><figcaption>${d.shots[i].cap}</figcaption></figure>`;
  const stops = {
    3: ['about', 'About the game', `<div class="prose">${d.about.slice(0, 3).map((p) => `<p>${p}</p>`).join('')}</div>`],
    9: ['', '', shots(1)],
    15: ['boards', 'Fifteen boards', `<p class="p">Each one opens differently. Pick one to see its real opening.</p><div class="open"><canvas id="open" role="img" aria-label="The opening board"></canvas><div><div class="pick" role="group" aria-label="Pick a board">${d.boards.map((b) => `<button type="button" data-board="${b.id}" aria-pressed="${b.id === 'rainbow'}" aria-label="${b.name}" title="${b.name}"><canvas data-board-icon="${b.id}" aria-hidden="true"></canvas></button>`).join('')}</div><h3 id="bn"></h3><p class="p" id="bb"></p><ul id="bd"></ul></div></div>`],
    21: ['', '', shots(0)],
    36: ['', '', `<div class="prose">${d.about.slice(3).map((p) => `<p>${p}</p>`).join('')}</div>`],
    50: ['', 'Round 50, written out', `<p class="p">A 1 with 900 zeros. The game writes it as 1.0e900.</p><p class="zeros" aria-hidden="true">1${'0'.repeat(900)}</p>`],
    57: ['', '', shots(2)],
    64: ['builds', 'Latest builds', `<ul class="builds" id="build-list">${d.builds.map((b) => `<li><a href="${b.href}"><time datetime="${b.date}">${b.when}</time><b>${d.esc(b.title)}</b><span>${d.esc(b.summary)}</span></a></li>`).join('')}</ul><p class="p"><a href="${L.notes}">All build notes</a></p>`],
    78: ['creators', 'For creators and game developers', `<div class="prose">${d.creators.map((p) => `<p>${p}</p>`).join('')}</div>`],
    92: ['investors', 'For investors', `<div class="prose">${d.investors.map((p) => `<p>${p}</p>`).join('')}</div>`],
    127: ['', 'How long is that number?', `<p class="p">The last target is <b>${d.targets[126].text}</b>. Typed out in this size, it would be a line <b id="km"></b> long.</p>`],
  };
  const byRound = new Map();
  for (const r of d.runs) byRound.set(r.round, [...(byRound.get(r.round) ?? []), r]);
  const run = (r) => `<div class="run"><canvas data-final="${r.i}" role="img" aria-label="${r.player}'s final board, ${r.board}, round ${r.round}, score ${r.score}"></canvas><p><b>${r.score}</b>${r.player}<br>${r.board}, ${r.mode}</p></div>`;
  const runsAt = (n) => (byRound.has(n) ? `<div class="stop runs"${n === 29 ? ' id="leaderboard"' : ''}>${n === 29 ? '<h2>Leaderboard</h2><p class="p">The best runs from the playtest so far, each at the round it reached. Hover or tap a tile to read its card.</p>' : ''}<div class="rr${byRound.get(n).length === 1 ? ' one' : ''}">${byRound.get(n).map(run).join('')}</div>${byRound.get(n).some((r) => r.score === '1e528') ? `<p class="p">${d.note}</p>` : ''}</div>` : '');

  if (d.targets.some((t, i) => i && t.log <= d.targets[i - 1].log)) throw new Error('a target is not higher than the one before');
  if (d.targets[49].log !== 900) throw new Error(`round 50 is not exactly 1e900 any more: ${d.targets[49].log}`);
  const rounds = d.targets.map(({ n, text, log }) => {
    const c = band(n);
    const t = (n - 1) / 126;
    const creature = life.find((x) => x[0] === n);
    const stop = stops[n];
    return `<li class="r" id="r${n}" data-n="${n}" data-t="${text}" style="--bg:${c.bg};--ink:${c.ink};--sh:${c.shade};--w:${Math.round(150 - t * 100)}%;--b:${Math.round(420 + t * 480)};--l:${(-0.02 + t * 0.055).toFixed(3)}em"><span class="ln" aria-hidden="true"></span><div class="row"><span class="n">${n}</span><span class="t">${text}</span></div>${creature ? `<button class="sea" type="button" tabindex="-1" aria-hidden="true" style="right:${creature[2]}vw;--s:${creature[3]}px"><canvas data-sea="${creature[1]}"></canvas></button>` : ''}${stop ? `<div class="stop"${stop[0] ? ` id="${stop[0]}"` : ''}>${stop[1] ? `<h2>${stop[1]}</h2>` : ''}${stop[2]}</div>` : ''}${runsAt(n)}</li>`;
  }).join('\n');

  const last = byRound.get(128) ?? [];
  const links = ['About', 'Boards', 'Leaderboard', 'Builds', 'Creators', 'Investors', 'Contact'].map((x) => `<a href="#${x.toLowerCase()}">${x}</a>`).join('');
  // The depth strip: the page's own colours from top to bottom. Pressing it jumps to that round.
  const strip = Array.from({ length: 42 }, (_, i) => `<i style="background:${band(i * 3 + 1).bg}"></i>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ColoRogue, a hardcore deckbuilder roguelike</title>
<meta name="description" content="ColoRogue is a hardcore deckbuilder roguelike played on a 5x5 board of colourful tiles. Play it on itch.io or join the Discord.">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#d3f5fb">
<meta property="og:title" content="ColoRogue, a hardcore deckbuilder roguelike">
<meta property="og:description" content="A hardcore deckbuilder roguelike played on a 5x5 board of colourful tiles.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://kodasdream.github.io/colorogue/">
<meta property="og:image" content="https://kodasdream.github.io/colorogue/images/share.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.png" type="image/png" sizes="64x64">
<link rel="preload" href="fonts/Anybody-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css?v=${V}">
</head>
<body>
<a class="skip" href="#rounds">Skip to content</a>
<header class="top"><a class="name" href="#top">ColoRogue</a>
<nav aria-label="On this page">${links}</nav>
<p class="gauge" aria-hidden="true"><span id="gn">Round 1</span><b id="gt">30</b></p><details class="menu"><summary>Menu</summary><nav aria-label="Sections">${links}</nav></details><a class="go" href="${L.play}">Play</a></header>
<div class="depth" id="depth" aria-hidden="true">${strip}<b id="mark"></b></div>
<main>
<section class="hero" id="top">
  <h1><span>Colo</span><span>Rogue</span></h1>
  <div><p>A hardcore deckbuilder roguelike played on a 5x5 board of colourful tiles. 127 total rounds. Every one asks for more than the last.</p>
  <p class="cta"><a href="${L.play}">Play on itch.io</a><a href="${L.discord}">Join the Discord</a></p></div>
  ${d.boat}
  ${d.lighthouse}
  <span class="dip" aria-hidden="true"></span>
  <p class="go-down">Each step down is a round and the score it asks for on Normal.</p>
</section>
<ol id="rounds">
${rounds}
</ol>
<section class="end" id="contact"><span class="ln" aria-hidden="true"></span>
  <p class="n">128</p>
  <h2>The killscreen</h2>
  <p class="p">127 total rounds, that's the max. Then an instant killscreen. ${last.length} of the runs on the leaderboard saw it.</p>
  <div class="rr">${last.map(run).join('')}</div>
  <div class="foot"><div><h3>Contact</h3><p><a href="mailto:${L.mail}">${L.mail}</a><br>${L.handle} on Discord<br><a href="${L.discord}">discord.gg/y36dCe4mAJ</a></p></div><p class="cta"><a href="${L.play}">Play on itch.io</a><a href="#top">Back to the surface</a></p></div>
  <p class="credit">Made by Zsombor, solo developer.</p>
</section>
</main>
<canvas id="tip" hidden aria-hidden="true"></canvas>
<script>window.BOARDS=${d.json(d.boards)};window.DIGITS=${Math.floor(d.targets[126].log) + 1};</script>
<script src="js/game-render.js?v=${V}"></script>
<script src="js/site.js?v=${V}"></script>
</body>
</html>
`;
};
