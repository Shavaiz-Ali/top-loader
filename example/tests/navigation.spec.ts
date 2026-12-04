import { expect, test, type Page } from '@playwright/test';

const routes = [
  { path: '/', link: 'Routebar home', heading: 'One progress bar. Any framework.' },
  { path: '/about', link: 'About', heading: 'About Routebar' },
  { path: '/demo', link: 'Playground', heading: 'Playground' },
  { path: '/contact', link: 'Support', heading: 'Support' },
  { path: '/docs', link: 'Docs', heading: 'Get started' },
];

function progressBar(page: Page) {
  return page.getByRole('progressbar', { name: 'Loading' });
}

async function countProgressStarts(page: Page) {
  await page.evaluate(() => {
    const { body } = document;
    let count = 0;
    body.dataset.progressStarts = '0';
    new MutationObserver((records) => {
      for (const { addedNodes } of records) {
        for (const node of addedNodes) {
          if (node instanceof HTMLElement && node.matches('.next-top-loader')) count++;
        }
      }
      body.dataset.progressStarts = String(count);
    }).observe(body, { childList: true, subtree: true });
  });
  return page.locator('body');
}

async function openDemo(page: Page) {
  await page.goto('/demo');
  await page.waitForLoadState('networkidle');
}

for (const source of routes) {
  test(`loads ${source.path} directly and navigates to every other page`, async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));

    expect((await page.goto(source.path))?.status()).toBe(200);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main').getByRole('heading', { name: source.heading, exact: true })).toBeVisible();
    await expect(progressBar(page)).toHaveCount(0);
    const trackedDocument = await countProgressStarts(page);

    for (const target of routes.filter(({ path }) => path !== source.path)) {
      await page.getByRole('link', { name: target.link, exact: true }).click();
      await expect(page).toHaveURL(target.path);
      await expect(page.locator('main').getByRole('heading', { name: target.heading, exact: true })).toBeVisible();
      await expect(progressBar(page)).toHaveCount(0);

      await page.getByRole('link', { name: source.link, exact: true }).click();
      await expect(page).toHaveURL(source.path);
      await expect(progressBar(page)).toHaveCount(0);
    }

    await expect(trackedDocument).toHaveAttribute('data-progress-starts', String((routes.length - 1) * 2));
    expect(errors).toEqual([]);
  });
}

test('requests an unknown path and renders the Next.js 404 page', async ({ page }) => {
  expect((await page.goto('/does-not-exist'))?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
  await expect(progressBar(page)).toHaveCount(0);
});

test('shows progress while a new route is pending and settles on commit', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');

  const isVueGuide = (url: URL) => /^\/docs\/vue(?:[/.]|$)/.test(url.pathname);
  let releaseRequest!: () => void;
  const requestGate = new Promise<void>((resolve) => { releaseRequest = resolve; });
  await page.route(isVueGuide, async (route) => {
    await requestGate;
    await route.continue();
  });

  try {
    const request = page.waitForRequest((pending) => isVueGuide(new URL(pending.url())), { timeout: 10_000 });
    await page.getByRole('link', { name: 'Vue', exact: true }).click();
    await request;
    await expect(page).toHaveURL('/');
    await expect(progressBar(page)).toBeVisible();
    await expect(page.locator('.next-top-loader-spinner')).toHaveCSS('animation-name', 'next-top-loader-spinner-rotation');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.next-top-loader-spinner')).toHaveCSS('animation-name', 'none');
    await expect(progressBar(page)).toHaveCSS('transition-property', 'none');
  } finally {
    releaseRequest();
  }

  await expect(page).toHaveURL('/docs/vue');
  await expect(progressBar(page)).toHaveCount(0);
});

test('tracks query and history navigation while ignoring hash changes', async ({ page }) => {
  await openDemo(page);
  const trackedDocument = await countProgressStarts(page);

  await page.getByRole('link', { name: 'Change query' }).click();
  await expect(page).toHaveURL('/demo?example=navigation');
  await expect(progressBar(page)).toHaveCount(0);

  await page.getByRole('link', { name: 'Jump to code' }).click();
  await expect(page).toHaveURL('/demo?example=navigation#code-example');
  await expect(progressBar(page)).toHaveCount(0);
  await expect(trackedDocument).toHaveAttribute('data-progress-starts', '1');

  await page.goBack();
  await expect(page).toHaveURL('/demo?example=navigation');
  await expect(progressBar(page)).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL('/demo');
  await expect(progressBar(page)).toHaveCount(0);
  await expect(trackedDocument).toHaveAttribute('data-progress-starts', '2');
  await page.goForward();
  await expect(page).toHaveURL('/demo?example=navigation');
  await expect(progressBar(page)).toHaveCount(0);
  await expect(trackedDocument).toHaveAttribute('data-progress-starts', '3');
});

test('ignores same-page, external, new-tab, download, and modified clicks', async ({ page }) => {
  await openDemo(page);

  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Playground' }).click();
  await expect(progressBar(page)).toHaveCount(0);

  await page.evaluate(() => {
    const targets = [
      { href: 'https://example.com/about' },
      { href: '/about', target: '_blank' },
      { href: '/about', download: 'about.html' },
      { href: '/about', ctrlKey: true },
    ];

    for (const { href, target, download, ctrlKey } of targets) {
      const anchor = document.createElement('a');
      anchor.href = href;
      if (target) anchor.target = target;
      if (download) anchor.download = download;
      anchor.addEventListener('click', (event) => event.preventDefault());
      document.body.append(anchor);
      anchor.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey }));
      anchor.remove();
    }
  });

  await expect(page).toHaveURL('/demo');
  await expect(progressBar(page)).toHaveCount(0);
});

test('clears a navigation that never commits', async ({ page }) => {
  const now = Date.now();
  await page.clock.install({ time: now });
  await openDemo(page);
  await page.clock.pauseAt(now + 60_000);

  await page.evaluate(() => {
    const link = document.createElement('a');
    link.href = '/about';
    link.addEventListener('click', (event) => event.preventDefault());
    document.body.append(link);
    link.click();
  });

  await expect(progressBar(page)).toBeVisible();
  await page.clock.fastForward(10_000);
  await expect(progressBar(page)).toHaveCount(0);
  await expect(page).toHaveURL('/demo');
});

test('runs all manual demos, preserves completed progress, and supports immediate restart', async ({ page }) => {
  const now = Date.now();
  await page.clock.install({ time: now });
  await openDemo(page);
  await page.clock.pauseAt(now + 60_000);

  const bar = page.getByRole('progressbar', { name: 'Playground loading' });
  const api = page.getByRole('button', { name: 'Simulate API Call (2s)' });
  const custom = page.getByRole('button', { name: 'Custom Progress Steps' });
  const progressive = page.getByRole('button', { name: 'Progressive Loading' });

  await api.dispatchEvent('click');
  await expect(bar).toHaveAttribute('aria-valuenow', '8');
  await expect(custom).toBeDisabled();
  await page.clock.runFor(600);
  expect(Number(await bar.getAttribute('aria-valuenow'))).toBeGreaterThan(8);
  await page.clock.runFor(1400);
  await expect(bar).toHaveAttribute('aria-valuenow', '100');

  await custom.dispatchEvent('click');
  await expect(bar).toHaveAttribute('aria-valuenow', '30');
  await page.clock.runFor(1000);
  await expect(bar).toHaveAttribute('aria-valuenow', '60');
  await page.clock.runFor(1000);
  await expect(bar).toHaveAttribute('aria-valuenow', '90');
  await page.clock.runFor(500);
  await expect(bar).toHaveAttribute('aria-valuenow', '100');
  await page.clock.runFor(250);
  await expect(bar).toHaveCount(0);

  await progressive.dispatchEvent('click');
  await expect(bar).toHaveAttribute('aria-valuenow', '0');
  await page.clock.runFor(2000);
  await expect(bar).toHaveAttribute('aria-valuenow', '100');
  await page.clock.runFor(250);
  await expect(bar).toHaveAttribute('aria-valuenow', '100');
  await page.clock.runFor(200);
  await expect(bar).toHaveCount(0);
});
