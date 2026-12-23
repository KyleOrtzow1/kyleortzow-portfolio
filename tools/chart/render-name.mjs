// Step 1 of 2: draws the name in Jost and records where each letter sits.
// Run from the repo root: node tools/chart/render-name.mjs (needs Playwright).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const OUT = 'tools/chart/build';
const font = readFileSync(
  'node_modules/@fontsource-variable/jost/files/jost-latin-wght-normal.woff2',
).toString('base64');

const layouts = {
  wide: { w: 1360, h: 570, lines: ['Kyle Ortzow'], css: 'font-size:208px;line-height:570px' },
  tall: {
    w: 720,
    h: 700,
    lines: ['Kyle', 'Ortzow'],
    css: 'font-size:188px;line-height:216px;padding-top:122px',
  },
};

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const letters = {};

for (const [name, { w, h, lines, css }] of Object.entries(layouts)) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(`<style>
    @font-face{font-family:J;src:url(data:font/woff2;base64,${font});font-weight:100 900}
    body{margin:0;background:#fff;font-family:J;font-weight:600;${css};text-align:center;
      letter-spacing:.03em;white-space:nowrap}</style>${lines.join('<br>')}`);
  await page.evaluate(() => document.fonts.load('600 20px J'));
  letters[name] = await page.evaluate(() =>
    [...document.body.childNodes]
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .flatMap((n) =>
        [...n.textContent].flatMap((ch, i) => {
          const range = document.createRange();
          range.setStart(n, i);
          range.setEnd(n, i + 1);
          const { left, right } = range.getBoundingClientRect();
          return ch.trim() ? [{ ch, left, right }] : [];
        }),
      ),
  );
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

writeFileSync(`${OUT}/letters.json`, JSON.stringify(letters));
await browser.close();
