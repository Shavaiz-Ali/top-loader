# Routebar

Routebar is a top loading progress bar for browser apps. A dependency-free JavaScript core tracks asynchronous work, and optional integrations connect it to React, Next.js, Vue Router, and Angular Router. The documentation includes recipes for SvelteKit, Solid Router, React Router, and custom routers.

## Install

```sh 
npm install @shavaizali/routebar
```

The renamed package is prepared for release. Until it is published, install it from a checkout:

```sh
npm ci
npm pack
# In the consuming application
npm install /path/to/shavaizali-routebar-1.0.0.tgz
```

## Quick start

```ts
import { createRoutebar } from '@shavaizali/routebar';
import '@shavaizali/routebar/styles.css';

const bar = createRoutebar({ color: '#2251e2', showSpinner: false });

const items = await bar.track(async () => {
  const response = await fetch('/api/items');
  if (!response.ok) throw new Error('Could not load items');
  return response.json();
});
```

Use `begin()` when your router provides separate events for the start and end of an operation. Call the returned function on success, cancellation, or error. Separate operations can overlap and the bar finishes when all of them settle. Use `start()`, `setProgress(percent)`, and `finish()` for direct control.

For an application without a bundler, serve the `dist` directory, link to `dist/styles.css`, and import `dist/index.js` from a native browser module. `createRoutebar()` can also be imported on the server without touching the DOM. Set up browser indicators and router subscriptions in your client entry point.

## Frameworks

| Stack | Entry | Setup |
| --- | --- | --- |
| JavaScript or a custom router | `@shavaizali/routebar` | [Core guide](./example/app/docs/content.ts) |
| React 18 or 19 | `@shavaizali/routebar/react` | Mount `LoaderProvider` and `TopLoader`. Use `useLoader()` to control progress. |
| Next.js App Router 13–16 | `@shavaizali/routebar/next` | Mount the provider and loader in the root layout. Links and browser history start automatically. |
| Vue Router 4 | `@shavaizali/routebar/vue` | Call `attachVueRouter(router, bar)` before installing the router. |
| Angular Router 20–22 | `@shavaizali/routebar/angular` | Call `attachAngularRouter(router, bar)` during browser application initialization. This entry is ESM. |
| React Router, SvelteKit, Solid Router | Framework recipe | [Lifecycle examples](./example/app/docs/content.ts) |

Always load `@shavaizali/routebar/styles.css`. The stylesheet includes the spinner and reduced-motion styling. Call the router adapter’s cleanup function before destroying its associated loader. Next.js programmatic navigation uses the manual controls, typically driven by React’s `useTransition`.

### Migrating from Next Top Loader

Change the component and hook imports from `@shavaizali/next-top-loader` to `@shavaizali/routebar/next`. The new stylesheet is `@shavaizali/routebar/styles.css`. The named and default `TopLoader` exports, `LoaderProvider`, and the React hooks are available from `/next`. The new root entry exposes the framework-independent API.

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

Routebar is distributed under the [MIT license](./LICENSE).
