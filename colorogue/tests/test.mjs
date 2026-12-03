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

  // The line starts at the rod's tip, and nothing of the hook shows above the water.
  const line = await p.evaluate(() => {
    const q = (s) => document.querySelector(s).getBoundingClientRect();
    const boat = q('.boat');
    const text = ['.hero .cta', '.go-down', '.hero p'].filter((s) => {
      const g = document.createRange();
      g.selectNodeContents(document.querySelector(s));
      const t = g.getBoundingClientRect();
      const k = boat.width / 300;
      return t.right > boat.left + 130 * k && t.left < boat.right && t.bottom > boat.top + 34 * k || t.right > boat.left && t.left < boat.right && t.bottom > boat.top + 90 * k;
    });
    const x = parseFloat(getComputedStyle(document.querySelector('.r .ln'), '::before').left) + 1;
    return { off: Math.abs(boat.left + boat.width / 30 - x), dip: Math.abs(q('.dip').left + 1 - x), inHero: !!document.querySelector('.hero .ln'), text, hookLeft: parseFloat(getComputedStyle(document.querySelector('.r .ln'), '::after').left) };
  });
  ok(line.off < 1 && line.dip < 1 && !line.inHero && line.hookLeft >= 0, `${tag} the line meets the rod ${JSON.stringify(line)}`);
  ok(!line.text.length, `${tag} text runs into the fisherman: ${line.text}`);
  if (w <= 1080) {
    await p.click('.menu summary');
    const nav = await p.locator('.menu nav').boundingBox();
    ok(nav && nav.x >= 0 && nav.x + nav.width <= w, `${tag} the menu fits`);
    await p.click('.menu nav a[href="#leaderboard"]');
    ok(!(await p.$eval('.menu', (e) => e.open)), `${tag} the menu closes after use`);
  } else ok(!(await p.isVisible('.menu')) && await p.isVisible('.top > nav'), `${tag} the header links`);
  if (w > 760) {
    const d = await p.locator('#depth').boundingBox();
    await p.mouse.click(d.x + 5, d.y + d.height * 0.5);
    await p.waitForTimeout(250);
    ok(/Round 6[2-6]$/.test(await p.textContent('#gn')), `${tag} the depth strip: ${await p.textContent('#gn')}`);
  } else ok(!(await p.isVisible('#depth')), `${tag} no strip on phones`);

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
