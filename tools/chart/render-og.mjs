// Draws public/og.png, the picture shown when the site is shared, from the running dev server.
// Usage: npm run dev, then: node tools/chart/render-og.mjs   (needs Playwright)
import { chromium } from 'playwright';

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  reducedMotion: 'reduce',
});
await page.goto(process.argv[2] ?? 'http://localhost:4321');
// The dev server may reload the page once after its first start, so let it settle.
await page.waitForTimeout(1500);
await page.addStyleTag({
  content: `
    header, .under, section, footer, .place { display: none !important; }
    body { padding: 40px 40px 0; }
    main::after { content: 'Machine learning and software engineering, San Francisco'; display: block; margin-top: 18px; font-size: 32px; }
  `,
});
await page.waitForTimeout(300);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
