import { expect, test, type Page } from '@playwright/test';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import pixelmatch from 'pixelmatch';

const folder = 'implementation-screenshots';
const reference = 'design-reference';
const diffs = 'test-results/visual-diffs';
type Crop = { left: number; top: number; width: number; height: number };
async function capture(page: Page) {
  await page.evaluate(async () => {
    document
      .querySelector('main')
      ?.toggleAttribute('data-scrollbar', document.body.scrollHeight > innerHeight);
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((image) => {
        image.loading = 'eager';
        return image.decode();
      }),
    );
  });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  return page.screenshot({ fullPage: true, caret: 'hide' });
}
async function compare(
  page: Page,
  files: string[],
  n: number,
  report: string[],
  source?: Buffer,
  crop?: Crop,
) {
  const file = files.find((f) => f.startsWith(String(n).padStart(2, '0') + '-'));
  if (!file) throw new Error('Missing baseline ' + n);
  const image = sharp(source ?? (await capture(page)));
  const meta = await image.metadata();
  // The reference browser reserved 15 CSS pixels for its vertical scrollbar.
  const region = crop ?? { left: 0, top: 0, width: 1348, height: meta.height };
  const actual = await image.extract(region).png().toBuffer();
  const slug = file.slice(0, -4);
  await writeFile(folder + '/' + slug + '.png', actual);
  const {
    data: expected,
    info: { width, height },
  } = await sharp(reference + '/' + file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  // No rescaling. Pad or clip the lower edge only for counting differing pixels.
  const rendered = await sharp(actual)
    .extend({ bottom: Math.max(0, height - region.height), background: '#10192e' })
    .png()
    .toBuffer();
  const pixels = await sharp(rendered)
    .extract({ left: 0, top: 0, width, height })
    .ensureAlpha()
    .raw()
    .toBuffer();
  const diff = Buffer.alloc(expected.length);
  const count = pixelmatch(expected, pixels, diff, width, height, {
    threshold: 0.12,
    includeAA: false,
  });
  const percent = (100 * count) / (width * height);
  await sharp(diff, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(diffs + '/' + slug + '.png');
  report.push(
    `| [${slug}](../design-reference/${file}) | [Rendered](${slug}.png) | ${width}×${height} | ${region.width}×${region.height} | ${percent.toFixed(2)}% |`,
  );
  expect.soft(region.width, slug + ' width').toBe(width);
  expect.soft(Math.abs(region.height - height), slug + ' height difference').toBeLessThanOrEqual(2);
  expect.soft(percent, slug + ' pixel mismatch (%)').toBeLessThan(5);
  console.log(slug, region.height - height, percent.toFixed(2));
}
async function stabilize(page: Page) {
  await page.addStyleTag({ content: 'html:has(main[data-scrollbar]) { width:1348px }' });
  await page.mouse.move(1340, 4);
  await expect(page.getByRole('heading').first()).toBeVisible();
}
test('capture and measure the 28 reference states', async ({ page }) => {
  const files = await readdir(reference);
  const report: string[] = [];
  await Promise.all([folder, diffs].map((dir) => mkdir(dir, { recursive: true })));
  const snap = (n: number, source?: Buffer, crop?: Crop) =>
    compare(page, files, n, report, source, crop);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const go = async (path: string) => {
    await page.goto(path);
    await stabilize(page);
  };
  const click = async (name: string) => {
    await button(name).click();
    await page.mouse.move(1340, 4);
  };
  await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));
  await go('/');
  await expect(page.getByRole('region', { name: 'Curated destinations' })).toBeVisible();
  await expect(button('Save Santorini to favorites')).toBeEnabled();
  // Read the real keyframe before freezing motion for the rest of the gallery.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const end = await page.evaluate(() => {
    const scene = document.querySelector('[data-current="true"]');
    const drift = scene?.getAnimations().find((a) => a instanceof CSSAnimation);
    if (!drift) throw new Error('Missing cinematic drift');
    const end =
      drift.effect instanceof KeyframeEffect
        ? drift.effect.getKeyframes().at(-1)?.transform
        : undefined;
    if (typeof end !== 'string') throw new Error('Missing drift endpoint');
    return end;
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('[data-current="true"]').evaluate((scene, transform) => {
    scene.animate([{ transform }], { duration: 0, fill: 'forwards' });
  }, end);
  const home = await capture(page);
  await snap(0, home);
  const slice = (n: number, top: number, height: number) =>
    snap(n, home, { top, height, width: 1348, left: 0 });
  await slice(1, 0, 705);
  await slice(2, 0, 168);
  const box = await page.getByRole('form', { name: 'Find your next escape' }).boundingBox();
  if (!box) throw new Error('Search missing');
  await snap(3, home, {
    top: Math.floor(box.y),
    left: Math.floor(box.x),
    width: Math.round(box.width),
    height: Math.round(box.height),
  });
  await page.getByRole('button', { name: /Travel style:/ }).click();
  await page.mouse.move(1340, 4);
  await snap(4, await capture(page), { left: 0, top: 0, width: 1348, height: 887 });
  await page.keyboard.press('Escape');
  for (const [i, region] of [
    'Curated destinations',
    'Travel experiences',
    'Featured trips',
    'Planning invitation',
    'Footer',
  ].entries()) {
    const slug = ['curated', 'experiences', 'featured', 'invitation', 'footer'][i];
    await page.goto('/components/' + slug);
    await expect(page.getByRole('region', { name: region, exact: true })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const rect = await page.getByRole('region', { name: region, exact: true }).boundingBox();
    if (!rect) throw new Error('Missing ' + region);
    await snap(i + 5, await capture(page), {
      left: 0,
      top: 0,
      width: 1348,
      height: Math.floor(rect.height),
    });
  }
  await go('/destinations');
  await expect(button('Save Santorini to favorites')).toBeEnabled();
  await snap(10);
  const viewport = { left: 0, top: 0, width: 1348, height: 835 };
  await page.getByRole('button', { name: /Experience:/ }).click();
  await page.mouse.move(1340, 4);
  await snap(11, await capture(page), viewport);
  await page.keyboard.press('Escape');
  await page.getByRole('searchbox').fill('No matching destination');
  await snap(12, await capture(page), viewport);
  await go('/destinations/santorini');
  await expect(button('Save Santorini to favorites')).toBeEnabled();
  await snap(13);
  await go('/packages');
  await click('Compare Aegean evenings');
  await click('Compare Kyoto in bloom');
  await snap(14);
  await click('Compare (2)');
  await expect(page.getByText('Change selection')).toBeVisible();
  await snap(15);
  await go('/packages/wadi-rum');
  await expect(button('Save Under the desert stars to favorites')).toBeEnabled();
  await snap(16);
  await go('/favorites');
  await snap(17);
  await go('/trips');
  await snap(18);
  await go('/destinations');
  for (const name of ['Santorini', 'Kyoto']) {
    const save = button('Save ' + name + ' to favorites');
    await save.click();
    await expect(save).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('link', { name: 'My favorites' }).click();
  await expect(page.getByText('Destinations', { exact: true })).toBeVisible();
  await snap(19);
  await go('/planner');
  await snap(20);
  await page.getByRole('button', { name: /Santorini/ }).click();
  await click('Choose dates');
  await snap(21);
  await click('Set preferences');
  await snap(22);
  await click('Build itinerary');
  await snap(23);
  await click('Save to My trips');
  await expect(page.getByText('Edit itinerary')).toBeVisible();
  await snap(24);
  await go('/booking/kyoto');
  await snap(25);
  await click('Review details');
  await snap(26);
  await click('Confirm preview');
  await expect(page.getByText(/end of the demo/)).toBeVisible();
  await snap(27);
  await writeFile(
    folder + '/README.md',
    [
      '# Rendered React gallery',
      '',
      'Chromium at 1× with a fixed January 2, 2027 clock. References are JPEG, captures are PNG. Pixelmatch threshold 0.12, anti-aliasing excluded. The comparison uses the reference bounds without scaling. See the root README for limitations.',
      '',
      '| Reference | React | Reference size | React size | Different pixels |',
      '|---|---|---|---|---|',
      ...report,
      '',
    ].join('\n'),
  );
  expect(report).toHaveLength(28);
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await expect(button('Save Santorini to favorites')).toBeEnabled();
    await writeFile(folder + '/home-' + width + '.png', await capture(page));
    await button('Menu').click();
    await page.getByRole('navigation').getByRole('link', { name: 'Destinations' }).click();
    await expect(page.getByRole('article')).toHaveCount(9);
    await writeFile(folder + '/explorer-' + width + '.png', await capture(page));
  }
});
