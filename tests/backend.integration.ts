import { expect, test } from '@playwright/test';
import destinations from '../src/mock-json/destinations.json' with { type: 'json' };
import packages from '../src/mock-json/packages.json' with { type: 'json' };
import itineraries from '../src/mock-json/itineraries.json' with { type: 'json' };

test('API mode sends requests to the configured base URL without starting MSW', async ({
  page,
  context,
}) => {
  const dataset: Record<string, unknown> = { destinations, packages, itineraries, favorites: [] };
  let ready = false;
  const requests = new Set<string>();
  await page.route('**/integration/v1/*', (route) => {
    const key = new URL(route.request().url()).pathname.split('/').at(-1) ?? '';
    requests.add(key);
    if (!ready)
      return route.fulfill({
        status: 503,
        json: { code: 'OFFLINE', message: 'Service temporarily unavailable' },
      });
    return route.fulfill({ json: dataset[key] });
  });
  await page.goto('/destinations');
  await expect(page.getByRole('alert')).toContainText('couldn’t load');
  ready = true;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('article')).toHaveCount(9);
  await expect(page.getByRole('button', { name: 'Save Kyoto to favorites' })).toBeEnabled();
  expect([...requests].sort()).toEqual(Object.keys(dataset).sort());
  expect(context.serviceWorkers()).toHaveLength(0);
});
