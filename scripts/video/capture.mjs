// Phone screenshots of the live site, used as screen textures in the video.
// Usage: node capture.mjs <base url, e.g. http://localhost:4321/StarSigned> <output folder>
// Each shot is saved as <lang>-<name>.png; element positions (CSS px) go to rects.json.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';

const [base, out] = process.argv.slice(2);
if (!out) throw new Error('usage: node capture.mjs <base url> <output folder>');
mkdirSync(out, { recursive: true });

// The site asks for system symbol fonts that a headless Linux box lacks: serve one under the first name in its stack.
const font = readFileSync(new URL('./node_modules/@fontsource/noto-sans-symbols/files/noto-sans-symbols-symbols-400-normal.woff2', import.meta.url)).toString('base64');
const CSS = `@font-face{font-family:'Segoe UI Symbol';src:url(data:font/woff2;base64,${font})}
*,*::before,*::after{animation-duration:1ms!important;animation-delay:0s!important;transition:none!important}
::-webkit-scrollbar{display:none}`;

// The same example person as in scene.js.
const PERSON = { name: 'Stella', iso: '1992-08-10', time: { hour: 14, minute: 30 }, place: { lat: 47.37, lon: 8.55, tz: 'Europe/Zurich' } };

const browser = await chromium.launch();
const rects = {};
for (const lang of ['de', 'en']) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: 'reduce', locale: lang, timezoneId: 'Europe/Berlin' });
  const go = async (path) => {
    await page.goto(`${base.replace(/\/$/, '')}/${lang}/${path}`, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: CSS });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
  };
  const shot = async (name, { marks = {}, height, clip } = {}) => {
    const key = `${lang}-${name}`;
    rects[key] = {};
    for (const [id, sel] of Object.entries(marks)) {
      const b = await page.locator(sel).first().boundingBox();
      if (!b) throw new Error(`${key}: nothing matches ${sel}`);
      rects[key][id] = [b.x, b.y, b.width, b.height].map(Math.round);
    }
    await page.screenshot({ path: `${out}/${key}.png`, ...(height && { fullPage: true, clip: { x: 0, y: 0, width: 390, height } }), ...(clip && { clip: await page.locator(clip).boundingBox() }) });
    console.log(key, rects[key]);
  };

  /** Taller than the screen, so the video can scroll it. The tab bar stays in place and is saved on its own. */
  const tall = async (name, marks, height) => {
    await shot(`${name}-bar`, { clip: '.tabbar' });
    await page.addStyleTag({ content: '.tabbar{visibility:hidden}' });
    await shot(name, { marks, height });
  };
  const fill = async (root, [day, month, year]) => { await page.fill(`${root} [name=day]`, day); await page.selectOption(`${root} [name=month]`, month); await page.fill(`${root} [name=year]`, year); };
  const settle = async () => { await page.addStyleTag({ content: CSS }); await page.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur(); }); await page.waitForTimeout(1500); };

  // Home and the date fields, filled one after the other. The button leads straight to the chart page.
  await go('');
  await shot('home', { marks: { form: '[data-finder] [data-birthdate]', day: '[name=day]', month: '[name=month]', year: '[name=year]', cta: '[data-finder] .cta', today: '.tabbar a[href$="/today/"]' } });
  await page.fill('[name=day]', '10');
  await shot('home1');
  await page.selectOption('[name=month]', '8');
  await shot('home2');
  await page.fill('[name=year]', '1992');
  await shot('home3');
  await page.click('[data-finder] .cta');
  await page.waitForSelector('.big-three');
  await settle();
  await shot('sign');

  // Full chart with time and place
  await go('chart/');
  await page.evaluate((p) => sessionStorage.setItem('chart', JSON.stringify(p)), { ...PERSON, place: { ...PERSON.place, name: lang === 'de' ? 'Zürich, Schweiz' : 'Zürich, Switzerland' } });
  await page.reload();
  await page.waitForSelector('.big-three');
  await settle();
  await tall('chart', { natal: '.natal' }, 2400);

  // Today: daily horoscope, further down the calendar
  await go('today/');
  await page.locator('[data-sign=leo]').click();
  await settle();
  await tall('today', { reading: '.reading', calendar: '[data-calendar]', first: '[data-calendar] .cal >> nth=1', last: '[data-calendar] .cal >> nth=3' }, 4700);

  // Match result
  await go('match/');
  await fill('[data-person=a]', ['10', '8', '1992']);
  await fill('[data-person=b]', ['8', '2', '1990']);
  await page.fill('[data-person=a] [name=name]', 'Stella'); await page.fill('[data-person=b] [name=name]', 'Noah');
  await page.click('.match-form .cta');
  await page.waitForSelector('.scores');
  await settle();
  await tall('match', { result: '[data-result]', scores: '.scores' }, 3000);
  await page.close();
}
await browser.close();
writeFileSync(`${out}/rects.json`, JSON.stringify(rects));
