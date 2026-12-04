# Top Loader for JavaScript, Next.js, and React

Top Loader adds a loading progress bar to the top of a page for route navigation, requests, and uploads. The dependency-free JavaScript core tracks async work, with integrations for the Next.js App Router, React, Vue Router, and Angular Router. The project also includes recipes for SvelteKit, Solid Router, React Router, and custom routers.

[npm package](https://www.npmjs.com/package/@shavaizali/top-loader) · [Next.js App Router setup](#nextjs-app-router) · [Framework integrations](#framework-integrations) · [API reference](#core-api)

## Install

```sh
npm install @shavaizali/top-loader
```

To try an unreleased checkout, build and install its tarball.

```sh
npm ci
npm pack
# In the consuming application
npm install /path/to/shavaizali-top-loader-VERSION.tgz
```

## Quick start

```ts
import { createTopLoader } from '@shavaizali/top-loader';
import '@shavaizali/top-loader/styles.css';

const bar = createTopLoader({ color: '#2251e2', showSpinner: false });

const items = await bar.track(async () => {
  const response = await fetch('/api/items');
  if (!response.ok) throw new Error('Could not load items');
  return response.json();
});
```

Use `begin()` when your router provides separate events for the start and end of an operation. Call the returned function on success, cancellation, or error. Separate operations can overlap and the bar finishes when all of them settle. Use `start()`, `setProgress(percent)`, and `finish()` for direct control.

For an application without a bundler, serve the `dist` directory, link to `dist/styles.css`, and import `dist/index.js` from a native browser module. `createTopLoader()` can also be imported on the server without touching the DOM. Set up browser indicators and router subscriptions in your client entry point.

### Next.js App Router

Mount the provider and loader in `app/layout.tsx` to show progress during internal link navigation and browser back or forward navigation.

```tsx
import TopLoader, { LoaderProvider } from '@shavaizali/top-loader/next';
import '@shavaizali/top-loader/styles.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LoaderProvider>
          <TopLoader />
          {children}
        </LoaderProvider>
      </body>
    </html>
  );
}
```

## Framework integrations

| Stack | Entry | Setup |
| --- | --- | --- |
| JavaScript or a custom router | `@shavaizali/top-loader` | [Core guide](./example/app/docs/content.ts) |
| React 18 or 19 | `@shavaizali/top-loader/react` | Mount `LoaderProvider` and `TopLoader`. Use `useLoader()` to control progress. |
| Next.js App Router 13–16 | `@shavaizali/top-loader/next` | Mount the provider and loader in the root layout. Links and browser history start automatically. |
| Vue Router 4 | `@shavaizali/top-loader/vue` | Call `attachVueRouter(router, bar)` before installing the router. |
| Angular Router 20–22 | `@shavaizali/top-loader/angular` | Call `attachAngularRouter(router, bar)` during browser application initialization. This entry is ESM. |
| React Router, SvelteKit, Solid Router | Framework recipe | [Lifecycle examples](./example/app/docs/content.ts) |

Always load `@shavaizali/top-loader/styles.css`. The stylesheet includes the spinner and reduced-motion styling. Call the router adapter’s cleanup function before destroying its associated loader. Next.js programmatic navigation uses the manual controls, typically driven by React’s `useTransition`.

### Migrating from Next Top Loader

Change the component and hook imports from `@shavaizali/next-top-loader` to `@shavaizali/top-loader/next`. The new stylesheet is `@shavaizali/top-loader/styles.css`. The named and default `TopLoader` exports, `LoaderProvider`, and the React hooks are available from `/next`. The new root entry exposes the framework-independent API.

Use `createTopLoader` in new code. Preview builds used the factory names `createLoadline` and `createRoutebar`, which are available as aliases. The stylesheet uses the selectors `.loadline` and `.loadline-spinner`.

### Custom CSS

Pass `className` and `spinnerClassName` to `createTopLoader()` or `<TopLoader>`. Load your own stylesheet after the package stylesheet and style the classes there. `--loadline-color` and `--loadline-height` override the matching appearance options.

```css
.dashboard-bar {
  --loadline-color: #953f2c;
  --loadline-height: 5px;
  border-radius: 0 0 4px 4px;
}
```

## Core API

| Method | Behavior |
| --- | --- |
| `start()` | Start or restart manual progress. |
| `finish()` | Complete manual progress once tracked operations settle. |
| `setProgress(percent)` | Set progress from 0 to 100 and disable crawl for the current run. |
| `begin()` | Start tracking one operation and get an idempotent completion callback. |
| `track(work)` | Run a function, track it until it settles, and preserve its returned value or error. |
| `reset()` | Hide immediately and invalidate existing completion callbacks. |
| `getState()` | Read the current phase, progress, and control mode. |
| `subscribe(listener)` | Observe subsequent state changes. Returns an unsubscribe function. |
| `destroy()` | Remove the indicator, clear timers, and dispose of the instance. |

### Configuration

| Option | Default | Meaning |
| --- | --- | --- |
| `color` | `#29d` | Bar and spinner color. |
| `height` | `3` | Bar height in pixels. |
| `speed` | `200` | Animation and completion duration in milliseconds. |
| `easing` | `ease` | CSS timing function. |
| `shadow` | `true` | Draw a glow behind the bar. |
| `showSpinner` | `true` | Show the spinner while loading. |
| `initialPosition` | `0.08` | Starting fraction between 0 and 1. |
| `crawl` | `true` | Advance toward 90% until manually controlled or complete. |
| `crawlSpeed` | `200` | Milliseconds between crawl updates. |
| `zIndex` | `9999` | Stacking order. |
| `label` | `Loading` | Accessible label for the core progress bar. |
| `target` | `document.body` | Optional mounting element for a local indicator. |

The React and Next.js components use the appearance and motion options through `zIndex`. `useLoader()` exposes `startLoader`, `stopLoader`, and `setProgress`. `useTopLoader()` also exposes visible progress through `isLoading` and `progress`.

## Development and tests

```sh
npm ci
npm test
cd example
npm ci
npx playwright install chromium
npm run build
npm run typecheck
npm run test:e2e
```

The browser suite starts a production Next.js docs server and builds separate fixtures for plain JavaScript, React, Vue Router, and Angular Router. Run `npm run dev` in `example` to read the docs and use the playground locally. The docs app installs a copy of the local package, so rebuild from the root and run `npm ci` from `example` after library changes.

## Release to npm

1. For the first release of `@shavaizali/top-loader`, add a GitHub Actions repository secret named `NPM_BOOTSTRAP_TOKEN`. Use a short-lived npm granular access token with **Read and write (stage only)** access to the `@shavaizali` scope. [npm access token setup](https://docs.npmjs.com/creating-and-viewing-access-tokens/)
2. Commit and push the new version in `package.json` and the lockfiles before creating a matching GitHub tag. Publish a stable GitHub release from that tag, such as `v1.0.2` for version `1.0.2`. The [publish workflow](./.github/workflows/publish.yml) checks the tagged version, builds and tests the package, and stages the first release if the bootstrap secret is set. Approve a staged release on npm with 2FA to make it public. [npm staged publishing](https://docs.npmjs.com/staged-publishing/)
3. For later releases, configure npm Trusted Publishing with owner `Shavaiz-Ali`, repository `top-loader`, workflow `publish.yml`, and permission for `npm publish`. Remove the bootstrap secret to switch the workflow to direct publishing with Trusted Publishing. [npm Trusted Publishing setup](https://docs.npmjs.com/trusted-publishers/)

Top Loader is distributed under the [MIT license](./LICENSE).
