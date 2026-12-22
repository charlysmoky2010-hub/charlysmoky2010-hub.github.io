import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { PDFDocument } from 'pdf-lib';

const baseUrl = process.env.ATLAS_PREVIEW_URL ?? 'http://127.0.0.1:4173';
const outputDir = 'artifacts';
await fs.mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
const browserErrors = [];
page.on('pageerror', error => browserErrors.push(error.message));
page.on('console', message => {
  if (message.type() === 'error') browserErrors.push(message.text());
});

try {
  const response = await page.goto(`${baseUrl}/anatolian-atlas/free-wave-exercise.html`, {
    waitUntil: 'networkidle',
  });
  assert.equal(response?.status(), 200, 'Desktop page must load successfully');
  assert.match(await page.title(), /One Line, Four Moods/i);

  const cards = page.locator('.mood-card');
  assert.equal(await cards.count(), 4, 'Four labelled drawing panels must be visible');
  assert.equal(await page.locator('main').count(), 1, 'One main landmark expected');

  // Desktop layout: two columns, no horizontal overflow.
  const desktop = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
    cards: [...document.querySelectorAll('.mood-card')].map(el => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    }),
  }));
  assert.ok(desktop.scroll <= desktop.viewport, 'Desktop layout has horizontal overflow');
  assert.ok(desktop.cards[0].x < desktop.cards[1].x, 'Desktop first row should have two columns');
  assert.ok(Math.abs(desktop.cards[0].y - desktop.cards[1].y) < 3, 'Desktop first row is misaligned');
  assert.ok(desktop.cards[2].y > desktop.cards[0].y, 'Desktop second row is missing');
  await page.screenshot({ path: `${outputDir}/atlas-desktop.png`, fullPage: true });

  // Mobile layout: one column and no horizontal overflow.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'networkidle' });
  const mobile = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
    cards: [...document.querySelectorAll('.mood-card')].map(el => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    }),
  }));
  assert.ok(mobile.scroll <= mobile.viewport, 'Mobile layout has horizontal overflow');
  assert.equal(mobile.cards.length, 4, 'Mobile view must retain all four drawing panels');
  assert.ok(mobile.cards.every((card, i) =>
    i === 0 || card.y > mobile.cards[i - 1].y
  ), 'Mobile drawing panels should stack vertically');
  assert.ok(mobile.cards.every(card => card.width > 250), 'Mobile drawing panel is too narrow');
  await page.screenshot({ path: `${outputDir}/atlas-mobile.png`, fullPage: true });

  // WCAG 2.1 A/AA automated accessibility audit.
  const accessibility = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const accessibilityReport = {
    violations: accessibility.violations.map(v => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })),
    })),
    passes: accessibility.passes.length,
    incomplete: accessibility.incomplete.length,
  };
  await fs.writeFile(
    `${outputDir}/atlas-accessibility-report.json`,
    JSON.stringify(accessibilityReport, null, 2)
  );

  // A4 print emulation: browser navigation/actions hidden and exactly one page.
  await page.emulateMedia({ media: 'print' });
  const printState = await page.evaluate(() => ({
    navDisplay: getComputedStyle(document.querySelector('.nav')).display,
    actionsDisplay: getComputedStyle(document.querySelector('.btnbar')).display,
    pageShadow: getComputedStyle(document.querySelector('.page')).boxShadow,
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
  }));
  assert.equal(printState.navDisplay, 'none', 'Navigation should be hidden in print');
  assert.equal(printState.actionsDisplay, 'none', 'Screen-only buttons should be hidden in print');
  assert.equal(printState.pageShadow, 'none', 'Print output should not retain screen shadow');

  const pdfBytes = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  const pdf = await PDFDocument.load(pdfBytes);
  assert.equal(pdf.getPageCount(), 1, `A4 print should fit on one page, found ${pdf.getPageCount()}`);
  const size = pdf.getPage(0).getSize();
  assert.ok(size.width > 590 && size.width < 601, `Unexpected A4 PDF width: ${size.width}`);
  assert.ok(size.height > 837 && size.height < 847, `Unexpected A4 PDF height: ${size.height}`);
  await fs.writeFile(`${outputDir}/atlas-print-a4.pdf`, pdfBytes);

  assert.deepEqual(browserErrors, [], `Browser console/runtime errors: ${browserErrors.join('; ')}`);
  assert.equal(accessibility.violations.length, 0,
    `Accessibility violations recorded in atlas-accessibility-report.json: ${accessibility.violations.map(v => v.id).join(', ')}`);
  console.log('PASS desktop layout: two columns, no horizontal overflow');
  console.log('PASS mobile layout: four stacked panels, no horizontal overflow');
  console.log('PASS WCAG 2.1 A/AA automated accessibility audit');
  console.log('PASS A4 print: navigation/actions hidden, one-page PDF generated');
  console.log('Artifacts: desktop screenshot, mobile screenshot, accessibility report, A4 PDF');
} finally {
  await browser.close();
}
