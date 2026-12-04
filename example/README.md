# Top Loader documentation and playground

From the repository root:

```sh
npm ci
npm run build
cd example
npm ci
npm run dev
```

Open `http://localhost:3000`. The site includes the framework guides, API reference, and an interactive playground for colors, height, animation speed, spinner, crawl, and exact progress.

The example installs a copy of the local package from `file:..`. Rebuild from the repository root and run `npm ci` from `example` after changing the library.

## Deploying on Vercel

Set **Root Directory** to `example`, use the Next.js framework preset, and enable **Include source files outside of the Root Directory** so Vercel can build the parent package. The checked-in `vercel.json` installs and builds Top Loader before installing the docs app.

The production build uses Vercel's `VERCEL_PROJECT_PRODUCTION_URL` for canonical URLs and `/sitemap.xml`. Set the production `SITE_URL` environment variable to the public origin if you use another host or want to choose a specific canonical domain. Vercel previews send `noindex`.

To reproduce the Vercel build from a fresh checkout, run these commands from `example`:

```sh
npm --prefix .. run install:docs
npm run build
```

## Production checks

```sh
npx playwright install chromium
npm run build
npm run typecheck
npm run test:e2e
```

The browser runner builds its framework fixtures before testing and starts the production server on port 3100. For a locally installed Chromium-based browser, set `PLAYWRIGHT_BROWSER_CHANNEL` to its Playwright channel name, such as `chrome` or `msedge`.
