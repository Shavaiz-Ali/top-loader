import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

test.beforeEach(async ({ page }) => {
  const assets = /\/framework-tests\/(javascript|react|vue|angular)\.(html|js|css)$/;
  await page.route(assets, (route) => {
    const match = new URL(route.request().url()).pathname.match(assets);
    if (!match) return route.abort();
    return route.fulfill({ path: resolve(__dirname, '../../build/loadline-fixtures', `${match[1]}.${match[2]}`) });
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

for (const [fixture, button] of [['javascript', 'Track work'], ['react', 'Run React task']]) {
  test(`${fixture} accepts a custom stylesheet`, async ({ page }) => {
    const start = new Date('2026-01-01T00:00:00Z');
    await page.clock.install({ time: start });
    await page.goto(`/framework-tests/${fixture}.html`);
    await page.addStyleTag({ content: '.fixture-bar { --loadline-color: #873b2a; --loadline-height: 7px; } .fixture-spinner { width: 24px; }' });
    const trigger = page.getByRole('button', { name: button });
    await expect(trigger).toBeVisible();
    await page.clock.pauseAt(new Date(start.getTime() + 10_000));
    await trigger.dispatchEvent('click');
    const bar = page.getByRole('progressbar', { name: 'Loading' });
    await expect(bar).toHaveCSS('background-color', 'rgb(135, 59, 42)');
    await expect(bar).toHaveCSS('height', '7px');
    await expect(page.locator('.fixture-spinner')).toHaveCSS('width', '24px');
  });
}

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
