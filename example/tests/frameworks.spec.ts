import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

test.beforeEach(async ({ page }) => {
  const assets = /\/framework-tests\/(javascript|react|vue|angular)\.(html|js|css)$/;
  await page.route(assets, (route) => {
    const match = new URL(route.request().url()).pathname.match(assets);
    if (!match) return route.abort();
    return route.fulfill({ path: resolve(__dirname, '../../build/routebar-fixtures', `${match[1]}.${match[2]}`) });
  });
});

test('runs the standalone loader in a browser and cleans up on destroy', async ({ page }) => {
  await page.goto('/framework-tests/javascript.html');
  const bar = page.getByRole('progressbar', { name: 'Loading' });
  await page.getByRole('button', { name: 'Track work' }).click();
  await expect(bar).toHaveCSS('background-color', 'rgb(176, 118, 255)');
  await expect(bar).toHaveCount(0);
  await page.getByRole('button', { name: 'Track work' }).click();
  await expect(bar).toBeVisible();
  await page.getByRole('button', { name: 'Destroy loader' }).click();
  await expect(bar).toHaveCount(0);
});

test('runs React without a Next.js router or provider', async ({ page }) => {
  await page.goto('/framework-tests/react.html');
  await page.getByRole('button', { name: 'Run React task' }).click();
  const bar = page.getByRole('progressbar', { name: 'Loading' });
  await expect(bar).toBeVisible();
  await expect(bar).toHaveCount(0);
});

for (const [fixture, name] of [['vue', 'Vue'], ['angular', 'Angular']]) {
  test(`${name} Router handles navigation, cancellation, errors, history, and detach`, async ({ page }) => {
    await page.goto(`/framework-tests/${fixture}.html`);
    const home = page.getByRole('heading', { name: `${name} home` });
    const destination = page.getByRole('heading', { name: `${name} destination` });
    const bar = page.getByRole('progressbar', { name: 'Loading' });
    await expect(home).toBeVisible();
    await expect(bar).toHaveCount(0);

    await page.getByRole('button', { name: 'Slow route' }).click();
    await expect(bar).toBeVisible();
    await expect(home).toBeVisible();
    await expect(destination).toBeVisible();
    await expect(bar).toHaveCount(0);

    await page.goBack();
    await expect(home).toBeVisible();
    await expect(bar).toHaveCount(0);

    for (const action of ['Cancel route', 'Error route']) {
      await page.getByRole('button', { name: action }).click();
      await expect(bar).toBeVisible();
      await expect(bar).toHaveCount(0);
      await expect(home).toBeVisible();
    }

    await page.getByRole('button', { name: 'Detach router' }).click();
    await page.getByRole('button', { name: 'Slow route' }).click();
    await expect(bar).toHaveCount(0);
    await expect(destination).toBeVisible();
    await expect(bar).toHaveCount(0);
  });
}
