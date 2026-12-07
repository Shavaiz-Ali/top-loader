import { expect, test } from '@playwright/test';

const guides = [
  ['javascript', 'JavaScript'], ['react', 'React'], ['next', 'Next.js'], ['vue', 'Vue Router'],
  ['angular', 'Angular Router'], ['svelte', 'SvelteKit'], ['solid', 'Solid Router'], ['api', 'API reference'], ['styling', 'Custom CSS'],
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

test('keeps the documentation sidebar below the header when scrolling to the footer', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 740 });
  await page.goto('/');
  const header = page.getByRole('banner');
  const menu = page.getByRole('navigation', { name: 'Documentation', exact: true });
  const firstLink = menu.getByRole('link', { name: 'Overview', exact: true });
  const lastLink = menu.getByRole('link', { name: 'API reference' });
  const outline = page.getByRole('navigation', { name: 'On this page' });
  const initialTop = (await menu.boundingBox())!.y;

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.getByRole('contentinfo')).toBeInViewport();
  await expect.poll(async () => (await menu.boundingBox())!.y).toBeGreaterThanOrEqual(initialTop - 1);
  expect((await firstLink.boundingBox())!.y).toBeGreaterThan((await header.boundingBox())!.height);
  await expect(lastLink).toBeInViewport({ ratio: 1 });
  await expect(outline.getByRole('link', { name: 'Customization and API' })).toHaveAttribute('aria-current', 'location');

  await page.setViewportSize({ width: 1536, height: 550 });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(async () => (await menu.boundingBox())!.y).toBeGreaterThanOrEqual(initialTop - 1);
  await lastLink.scrollIntoViewIfNeeded();
  await expect(lastLink).toBeInViewport({ ratio: 1 });
});

test('uses a collapsible guide list and reading links on small screens', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/next');
  const menu = page.getByRole('navigation', { name: 'Documentation', exact: true });
  await expect(menu).toHaveCount(0);
  await page.getByText('Browse documentation', { exact: false }).click();
  await menu.getByRole('link', { name: 'Custom CSS' }).click();
  await expect(page).toHaveURL('/docs/styling');
  await expect(menu).toHaveCount(0);
  await page.locator('summary').filter({ hasText: /^On this page$/ }).click();
  await page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: 'Write your stylesheet' }).click();
  await expect(page).toHaveURL('/docs/styling#stylesheet');
  await expect(page.getByRole('navigation', { name: 'On this page' })).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Continue reading' }).getByRole('link', { name: 'Next API reference' }).click();
  await expect(page).toHaveURL('/docs/api');
});

test('searches documentation with the keyboard and opens the matching section', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Search docs…' });
  await trigger.focus();
  await page.keyboard.press('/');
  const dialog = page.getByRole('dialog', { name: 'Search documentation' });
  const input = dialog.getByRole('searchbox');
  await expect(input).toBeFocused();
  await input.fill('nonexistent topic');
  await expect(dialog.getByText('No results', { exact: false })).toBeVisible();
  await input.fill('setProgress');
  await input.press('ArrowDown');
  await expect(dialog.getByRole('link', { name: 'Core methods API reference' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/docs/api#methods');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: 'Core methods' })).toHaveAttribute('aria-current', 'location');
});

test('follows the system theme and persists the chosen theme across routes and reloads', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
  await page.getByRole('link', { name: 'Docs', exact: true }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
});

test('offers project support links and fits the GitHub shortcut in the header', async ({ page }) => {
  const repository = 'https://github.com/Shavaiz-Ali/top-loader';
  await page.goto('/contact');
  await expect(page.getByRole('link', { name: 'Star the repository' })).toHaveAttribute('href', repository);
  await expect(page.getByRole('link', { name: 'Discuss sponsorship' })).toHaveAttribute('href', `${repository}/issues/new?title=Sponsorship%20inquiry`);
  await expect(page.getByRole('link', { name: 'GitHub issues' })).toHaveAttribute('href', `${repository}/issues`);
  await expect(page.getByRole('link', { name: 'Read the documentation' })).toHaveAttribute('href', '/docs');

  const header = page.getByRole('banner');
  const github = header.getByRole('link', { name: 'GitHub repository' });
  await expect(github).toHaveAttribute('href', repository);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    await expect(github).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `page width at ${width}px`).toBe(width);
    const overlaps = await header.evaluate((element) => {
      const controls = Array.from(element.querySelectorAll('.brand, .search-trigger, .primary-nav a, .theme-toggle'));
      const boxes = controls.map((control) => control.getBoundingClientRect());
      return boxes.some((a, index) => boxes.slice(index + 1).some((b) =>
        a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top));
    });
    expect(overlaps, `header controls at ${width}px`).toBe(false);
  }
});

test('runs the hero example and copies the installation command', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Copy install command' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('npm install @shavaizali/top-loader');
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
  await expect(page.locator('.playground-display .loadline-spinner')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(preview).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Ready');

  const violet = page.getByRole('button', { name: 'Violet', exact: true });
  await violet.click();
  await expect(violet).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('slider', { name: 'Manual progress' }).fill('42');
  await expect(preview).toHaveAttribute('aria-valuenow', '42');
  await expect(preview).toHaveCSS('background-color', 'rgb(139, 92, 246)');
  await expect(page.getByRole('status')).toHaveText('Manual');
  await expect(page.locator('#code-example code')).toContainText("color: '#8b5cf6'");
});
