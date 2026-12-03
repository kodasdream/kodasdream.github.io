// Browser tests. Usage: node tests/test.mjs <base url> [folder for screenshots]
// For example https://kodasdream.github.io/colorogue/ or a local server that has this folder at /colorogue/.
// Playwright comes from the PLAYWRIGHT environment variable (the path of its index.mjs).
import { pathToFileURL } from 'node:url';

const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT).href);
const U = process.argv[2];
const shots = process.argv[3];
const b = await chromium.launch({ args: ['--no-sandbox'] });
let bad = 0;
let n = 0;
const ok = (c, m) => {
  n++;
  if (!c) {
    bad++;
    console.log('FAIL', m);
  }
};

const sizes = [
  { w: 1920, h: 1080 },
  { w: 1440, h: 900 },
  { w: 1440, h: 620 },
  { w: 1180, h: 800 },
  { w: 1001, h: 800 },
  { w: 820, h: 1100, touch: true },
  { w: 761, h: 900 },
  { w: 390, h: 844, touch: true },
  { w: 320, h: 640, touch: true },
  { w: 1440, h: 900, calm: true },
];

for (const { w, h, calm, touch } of sizes) {
  const tag = `${w}x${h}${calm ? ' reduced' : ''}`;
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: calm ? 'reduce' : 'no-preference', hasTouch: !!touch });
  const p = await c.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  p.on('response', (r) => r.status() >= 400 && errs.push(`${r.status()} ${r.url()}`));
  p.on('request', (r) => !r.url().startsWith(new URL(U).origin) && !r.url().startsWith('data:') && errs.push(`outside request ${r.url()}`));
  await p.goto(U, { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);

  const size = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(size[0] <= w && size[1] === w, `${tag} the page is ${size} wide`);
  if (shots) await p.screenshot({ path: `${shots}/hero-${w}x${h}${calm ? '-calm' : ''}.png` });

  // No hero text may run into the tower.
  const hits = await p.evaluate(() => {
    const house = document.querySelector('.lighthouse').getBoundingClientRect();
    const k = house.width / 420;
    const tower = { left: house.left + 155 * k, right: house.left + 305 * k, top: house.top + 18 * k };
    return ['h1 span:last-child', '.hero p', '.hero .cta', '.go-down'].filter((s) => {
      const g = document.createRange();
      g.selectNodeContents(document.querySelector(s));
      const q = g.getBoundingClientRect();
      return q.right > tower.left && q.left < tower.right && q.bottom > tower.top;
    });
  });
  ok(!hits.length, `${tag} text runs into the lighthouse: ${hits}`);

  ok((await p.$$('.r')).length === 127, `${tag} 127 rounds`);
  ok(await p.$$eval('.t', (l) => l.every((e) => e.getBoundingClientRect().right <= innerWidth && e.scrollWidth <= e.clientWidth + 1)), `${tag} a target runs off the page`);
  const covered = await p.evaluate(() => [...document.querySelectorAll('.sea')].filter((s) => s.offsetWidth).filter((s) => {
    const g = document.createRange();
    g.selectNodeContents(s.parentElement.querySelector('.t'));
    return s.getBoundingClientRect().left < g.getBoundingClientRect().right - 4;
  }).map((s) => s.parentElement.id));
  ok(!covered.length, `${tag} a creature covers a number: ${covered}`);

  await p.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
  });
  for (const [id, want] of [['r42', /Round 4[2-6]/], ['r100', /Round 10\d/], ['contact', /Round 128/]]) {
    await p.evaluate((i) => document.getElementById(i).scrollIntoView(), id);
    await p.waitForTimeout(250);
    ok(want.test(await p.textContent('#gn')), `${tag} gauge at ${id}: ${await p.textContent('#gn')}`);
  }
  for (const id of ['about', 'boards', 'leaderboard', 'builds', 'creators', 'investors', 'contact']) ok(await p.$(`#${id}`), `${tag} #${id}`);

  const names = new Set();
  for (const x of await p.$$('[data-board]')) {
    await x.click();
    names.add(await p.textContent('#bn'));
  }
  ok(names.size === 15, `${tag} ${names.size} boards`);
  await p.click('[data-board="cherry"]');
  await p.evaluate(() => document.getElementById('open').scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(500);
  const r = await p.locator('#open').boundingBox();
  if (touch) await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  else await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await p.waitForTimeout(200);
  const card = await p.$eval('#tip', (e) => {
    const q = e.getBoundingClientRect();
    return { hidden: e.hidden, left: q.left, right: q.right };
  });
  ok(!card.hidden && card.left >= 0 && card.right <= w + 1, `${tag} a tile's card ${JSON.stringify(card)}`);
  await p.keyboard.press('Escape');
  ok(await p.$eval('#tip', (e) => e.hidden), `${tag} Escape closes the card`);

  ok((await p.$$('[data-final]')).length === 7, `${tag} 7 final boards`);
  ok((await p.$$('#build-list a')).length === 4 && (await p.getAttribute('#build-list a', 'href')).startsWith('/personal/newsletter/'), `${tag} build notes`);
  const km = Number((await p.textContent('#km')).replace(' km', ''));
  ok(km > 1 && km < 3, `${tag} length ${km} km`);
  ok((await p.evaluate(() => Object.keys(localStorage).length)) === 0, `${tag} writes to localStorage`);
  ok(!errs.length, `${tag} ${errs.slice(0, 4).join(' | ')}`);
  await c.close();
}

const html = await (await fetch(U)).text();
const image = html.match(/og:image" content="([^"]+)"/)[1].replace('https://kodasdream.github.io/colorogue/', U);
ok((await fetch(image)).ok, `og:image ${image}`);
ok(!/noindex/.test(html), 'noindex is gone');
await b.close();
console.log(bad ? `${bad} FAILURES of ${n}` : `ALL OK, ${n} checks`);
process.exitCode = bad ? 1 : 0;
