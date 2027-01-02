import { test, expect, type Page } from '@playwright/test';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true });
test('hero carousel, keyboard menus, search, clear and gallery', async ({ page }) => {
  await page.goto('/');
  await expect(button(page, 'Play automatic slides')).toBeVisible();
  await button(page, 'Next destination').click();
  await expect(page.getByText('Kyoto, Japan', { exact: true })).toBeVisible();
  const select = button(page, 'Travel style: Any style');
  await select.press('ArrowDown');
  await expect(page.getByRole('option', { name: /Any style/ })).toBeFocused();
  const option = page.getByRole('option', { name: /Nature/ });
  expect(
    await option.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(rect.left + 12, rect.top + 20));
    }),
  ).toBe(true);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(button(page, 'Travel style: Culture')).toBeFocused();
  await page.getByRole('searchbox').fill('Kyoto');
  await button(page, 'Explore').click();
  await expect(page.getByText('1 destination', { exact: true })).toBeVisible();
  await button(page, 'Trip cost: Any budget').click();
  await page.getByRole('option', { name: 'Over $900' }).click();
  await expect(page.getByText('No matching places yet')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).last().click();
  await expect(page.getByRole('article')).toHaveCount(9);
  await page.getByRole('link', { name: /Greece Santorini/ }).click();
  await page.getByRole('button', { name: 'Whitewashed terrace at sunset' }).click();
  await expect(page.getByRole('img', { name: 'Whitewashed terrace at sunset' })).toHaveCount(2);
});
test('favorites persist and comparison respects the three-package limit', async ({ page }) => {
  await page.goto('/packages');
  await button(page, 'Save Kyoto in bloom to favorites').click();
  await expect(button(page, 'Save Kyoto in bloom to favorites')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  for (const title of ['Aegean evenings', 'Kyoto in bloom', 'Along the alpine ridges'])
    await button(page, 'Compare ' + title).click();
  await expect(button(page, 'Compare Under the desert stars')).toBeDisabled();
  await button(page, 'Compare (3)').click();
  await expect(page.getByRole('article')).toHaveCount(3);
  await link(page, 'Change selection').click();
  await expect(button(page, 'Compare (3)')).toBeEnabled();
  await link(page, 'My favorites').click();
  await page.reload();
  await expect(page.getByText('Kyoto in bloom')).toBeVisible();
  await button(page, 'Save Kyoto in bloom to favorites').click();
  await expect(page.getByText('Where do you dream of going?')).toBeVisible();
});
test('plan, validate dates, edit costs, reload, modify and remove a trip', async ({ page }) => {
  await page.goto('/planner');
  await button(page, 'Choose dates').click();
  await expect(page.getByRole('alert')).toBeVisible();
  for (const name of ['Santorini', 'Kyoto'])
    await page.getByRole('button', { name: new RegExp(name) }).click();
  await button(page, 'Choose dates').click();
  await page.getByLabel('Start date').fill('2035-04-01');
  await page.getByLabel('End date').fill('2035-04-01');
  await button(page, 'Set preferences').click();
  await expect(page.getByRole('alert')).toContainText('2 to 30');
  await page.getByLabel('End date').fill('2035-04-03');
  await page.getByLabel('Travelers').fill('2');
  await button(page, 'Set preferences').click();
  await button(page, 'Build itinerary').click();
  await expect(page.getByLabel('Activity')).toHaveCount(3);
  await page.getByLabel('Activity').first().fill('Breakfast by the sea');
  await page.getByLabel('Cost (USD)').first().fill('120');
  await expect(page.getByText('$900', { exact: true })).toHaveCount(2);
  await button(page, 'Save to My trips').click();
  await expect(link(page, 'Edit itinerary')).toBeVisible();
  await page.reload();
  await link(page, 'Edit itinerary').click();
  await expect(page.getByLabel('Activity').first()).toHaveValue('Breakfast by the sea');
  await page.getByLabel('Cost (USD)').first().fill('100');
  await button(page, 'Save to My trips').click();
  await expect(page.getByText(/860 estimated/)).toBeVisible();
  await button(page, 'Remove').click();
  await button(page, 'Keep trip').click();
  await button(page, 'Remove').click();
  await button(page, 'Confirm removal').click();
  await expect(page.getByText('Your first itinerary starts here')).toBeVisible();
});
test('preview validates details, allows corrections and omits personal data', async ({ page }) => {
  await page.goto('/booking/kyoto');
  await page.getByLabel('Email').fill('invalid');
  await button(page, 'Review details').click();
  await expect(page.getByLabel('Email')).toBeFocused();
  await page.getByLabel('Email').fill('member@example.com');
  await button(page, 'Review details').click();
  await button(page, 'Edit details').click();
  await page.getByLabel('Travelers').fill('2');
  const start = await page.getByLabel('Preferred start date').inputValue();
  await button(page, 'Review details').click();
  const receipt = page.waitForRequest((req) => req.url().endsWith('/api/booking-preview'));
  await button(page, 'Confirm preview').click();
  expect((await receipt).postDataJSON()).toEqual({ packageId: 'kyoto', people: 2, start });
  await expect(page.getByText(/No booking was made/)).toContainText('$1,450');
});
test('a storage failure can be recovered without reloading', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('waylune.mock.v1.favorites', 'broken'));
  await page.goto('/favorites');
  await expect(page.getByRole('alert')).toBeVisible();
  await page.evaluate(() => localStorage.removeItem('waylune.mock.v1.favorites'));
  await button(page, 'Try again').click();
  await expect(page.getByText('Where do you dream of going?')).toBeVisible();
});
for (const width of [320, 390, 768, 1024, 1440]) {
  test('responsive navigation and page widths at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Curated destinations' })).toBeVisible();
    const fits = async () =>
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    await fits();
    if (width <= 900) {
      await button(page, 'Menu').click();
      await page.keyboard.press('Escape');
      await expect(button(page, 'Menu')).toHaveAttribute('aria-expanded', 'false');
      await button(page, 'Menu').click();
    }
    await page
      .getByRole('navigation', { name: 'Waylune navigation' })
      .getByRole('link', { name: 'Destinations', exact: true })
      .click();
    await expect(page.getByText('9 destinations')).toBeVisible();
    await fits();
    await page.getByRole('link', { name: /Greece Santorini/ }).click();
    await expect(link(page, 'Plan this trip')).toBeVisible();
    await fits();
    await link(page, 'Plan this trip').click();
    await expect(button(page, 'Choose dates')).toBeVisible();
    await fits();
  });
}
test('motion-enabled carousel can pause, advance, resume and autoplay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await button(page, 'Pause automatic slides').click();
  await button(page, 'Next destination').click();
  await button(page, 'Play automatic slides').click();
  await page.mouse.move(1, 1);
  await expect(page.getByText('Wadi Rum, Jordan')).toBeVisible({ timeout: 14000 });
});
