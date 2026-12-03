// Takes images/share.png (the picture shown when the link is shared) from the page's hero.
// Usage: node tests/share.mjs <base url>. Playwright comes from PLAYWRIGHT, as in test.mjs.
import { pathToFileURL, fileURLToPath } from 'node:url';

const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT).href);
const b = await chromium.launch({ args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await p.goto(process.argv[2], { waitUntil: 'networkidle' });
// Just the title, the line and the lighthouse: no header, no fishing line, no buttons.
await p.addStyleTag({ content: '.top, .line, .cta, .go-down { display: none !important; } .hero { min-height: 630px !important; height: 630px; padding: 70px 60px 60px 70px !important; align-content: start !important; } .hero h1 { font-size: 142px !important; } .hero > div { max-width: 660px !important; font-size: 27px !important; margin-top: 44px !important; } .lighthouse { height: 590px !important; right: 60px !important; }' });
await p.waitForTimeout(400);
await p.screenshot({ path: fileURLToPath(new URL('../images/share.png', import.meta.url)) });
await b.close();
