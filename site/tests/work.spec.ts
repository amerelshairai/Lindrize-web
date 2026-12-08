import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import work from '../src/data/work.json' with { type: 'json' };
import { expectNoSidewaysScroll, watchForErrors } from './helpers';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const slugs = work.systems.map((s) => s.slug);
const pages = ['/work/', ...slugs.map((s) => `/work/${s}/`)].flatMap((p) => [p, `/ar${p}`]);

for (const url of pages) {
  test(`work: ${url} passes axe in light and dark, and fits a phone`, async ({ browser }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      const context = await browser.newContext({ colorScheme, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = watchForErrors(page);
      await page.goto(url);
      const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
      expect(results.violations.map((v) => `${colorScheme} ${v.id}: ${v.nodes.length} × ${v.help}`)).toEqual([]);
      await page.setViewportSize({ width: 360, height: 800 });
      await expectNoSidewaysScroll(page);
      expect(errors).toEqual([]);
      await context.close();
    }
  });
}

test('the owner’s private ROI blanks never appear on any work page', async ({ page }) => {
  const blanks = work.systems.flatMap((s) => ('confirm' in s.roi ? (s.roi.confirm as string[]) : []));
  expect(blanks.length).toBeGreaterThan(0);
  for (const url of pages) {
    await page.goto(url);
    const html = await page.content();
    expect(html).not.toContain('___');
    for (const line of blanks) expect(html).not.toContain(line.split(':')[0]!.slice(0, 30) + ': ___');
  }
});

test('the demo is labelled as fictional on its card, its page and its title', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#built')).toContainText('Live demo · fictional agency');
  await page.goto('/work/darb-al-yasmeen/');
  await expect(page).toHaveTitle(/fictional demo/);
  await expect(page.locator('h1')).toContainText('demo');
  await expect(page.locator('main, body').first()).toContainText('Live demo · fictional agency');
  await expect(page.getByRole('link', { name: 'Try the demo on Instagram' })).toHaveAttribute('href', 'https://ig.me/m/darb_alyasmeen');
});

test('the Growth Engine is labelled as our own system and grouped in four parts', async ({ page }) => {
  await page.goto('/work/lindrize-growth-engine/');
  await expect(page.locator('main, body').first()).toContainText('Built for Lindrize');
  await expect(page.locator('.flow-list h3.group')).toHaveText(['Find', 'Qualify', 'Reach', 'Control']);
  await expect(page.locator('article.flow')).toHaveCount(13);
});

test('every workflow has its diagram, and no n8n or Sheets address is linked', async ({ page }) => {
  for (const s of work.systems) {
    await page.goto(`/work/${s.slug}/`);
    await expect(page.locator('figure.diagram img')).toHaveCount(s.workflows.length);
    const hrefs = await page.locator('a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
    expect(hrefs.filter((h) => /n8n|webhook|docs\.google|sheets/i.test(h))).toEqual([]);
  }
});

test('the diagram viewer zooms, moves, steps through and closes back to its diagram', async ({ page }) => {
  await page.goto('/work/al-thakreen/');
  const first = page.locator('[data-diagram]').first();
  await first.scrollIntoViewIfNeeded();
  await first.click();
  const viewer = page.locator('dialog[data-viewer]');
  await expect(viewer).toBeVisible();
  await expect(viewer.locator('[data-viewer-pos]')).toHaveText('1 / 9');
  const img = viewer.locator('[data-viewer-img]');
  await expect(img).toHaveJSProperty('complete', true);
  const before = await img.evaluate((el) => (el as HTMLElement).style.transform);
  await page.getByRole('button', { name: 'Zoom in' }).click();
  const after = await img.evaluate((el) => (el as HTMLElement).style.transform);
  expect(after).not.toBe(before);
  await page.getByRole('button', { name: 'Next diagram' }).click();
  await expect(viewer.locator('[data-viewer-pos]')).toHaveText('2 / 9');
  await expect(viewer.getByRole('link', { name: 'Open original' })).toHaveAttribute('href', /\/work\/diagrams\/thakreen_task1\.svg$/);
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(first).toBeFocused();
});

test('Home leads with the proof, and Design your agent is no longer in the hero', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.hero');
  await expect(hero.getByRole('link', { name: 'See our work' })).toHaveAttribute('href', '/work/');
  await expect(hero.getByRole('link', { name: 'Design your agent' })).toHaveCount(0);
  const order = await page.locator('main > section, body > section, section.sec, section.hero').evaluateAll((els) => els.map((e) => e.id || e.className));
  expect(order.indexOf('built')).toBeLessThan(order.indexOf('how'));
  await expect(page.locator('#built li.card')).toHaveCount(4);
});
