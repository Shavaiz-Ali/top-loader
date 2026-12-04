import { expect, test } from '@playwright/test';

const guides = [
  ['javascript', 'JavaScript'], ['react', 'React'], ['next', 'Next.js'], ['vue', 'Vue Router'],
  ['angular', 'Angular Router'], ['svelte', 'SvelteKit'], ['solid', 'Solid Router'], ['api', 'API reference'],
];

for (const [slug, title] of guides) {
  test(`loads the ${title} documentation directly and from the menu`, async ({ page }) => {
    expect((await page.goto(`/docs/${slug}`))?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy code' }).first()).toBeVisible();
    const menu = page.getByRole('navigation', { name: 'Documentation' });
    await expect(menu.getByRole('link', { name: title, exact: true })).toHaveAttribute('aria-current', 'page');
    await menu.getByRole('link', { name: 'Get started' }).click();
    await expect(page).toHaveURL('/docs');
    await menu.getByRole('link', { name: title, exact: true }).click();
    await expect(page).toHaveURL(`/docs/${slug}`);
  });
}

test('shows a 404 for an unknown framework guide', async ({ page }) => {
  expect((await page.goto('/docs/does-not-exist'))?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
});

test('runs the hero example and copies the installation command', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Copy install command' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('npm install @shavaizali/routebar');
  await page.getByRole('button', { name: 'Run example' }).click();
  await expect(page.getByRole('progressbar', { name: 'Preview loading' })).toBeVisible();
  await expect(page.getByText('Completed', { exact: true })).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Preview loading' })).toHaveCount(0);
});

test('fits a narrow screen and applies playground settings and reset', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ['/', '/docs/angular', '/demo']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    const hasGradient = await page.locator('body').evaluate((body) =>
      [body, ...body.querySelectorAll('*')].some((element) => getComputedStyle(element).backgroundImage.includes('gradient(')));
    expect(hasGradient).toBe(false);
  }

  await page.getByLabel('Spinner', { exact: true }).uncheck();
  await page.getByLabel('Height').fill('8');
  await page.getByRole('button', { name: 'Simulate API Call (2s)' }).click();
  const preview = page.getByRole('progressbar', { name: 'Playground loading' });
  await expect(preview).toHaveCSS('height', '8px');
  await expect(page.locator('.playground-display .routebar-spinner')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(preview).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Ready');
});
