export interface GuideContent {
  title: string;
  intro: string;
  file: string;
  code: string;
  notes: string[];
  extra?: { title: string; file: string; code: string };
}

export const guides = {
  javascript: {
    title: 'JavaScript', intro: 'Use the browser core in any framework, a custom router, or a plain JavaScript application.', file: 'main.js',
    code: `import { createTopLoader } from '@shavaizali/top-loader';
import '@shavaizali/top-loader/styles.css';

const bar = createTopLoader({ color: '#2251e2', showSpinner: false });

async function loadItems() {
  return bar.track(async () => {
    const response = await fetch('/api/items');
    if (!response.ok) throw new Error('Could not load items');
    return response.json();
  });
}

document.querySelector('#load-items')?.addEventListener('click', async () => {
  try {
    const items = await loadItems();
    console.log(items);
  } catch (error) {
    console.error(error);
  }
});`,
    notes: ['Import the stylesheet with your bundler or include dist/styles.css as a stylesheet and dist/index.js as a native ES module. Serve the entire dist directory so relative imports resolve.', 'Use begin() when a router exposes separate start and terminal events. Keep the returned callback and call it on completion, cancellation, or error.', 'Call destroy() when removing the integration. Each loader instance owns its own DOM and timers.'],
  },
  react: {
    title: 'React', intro: 'Use the React provider and hook in any React application. Use your router’s state or the manual actions to drive the bar.', file: 'App.tsx',
    code: `import TopLoader, { LoaderProvider, useLoader } from '@shavaizali/top-loader/react';
import '@shavaizali/top-loader/styles.css';

function Refresh() {
  const { startLoader, stopLoader } = useLoader();
  async function refresh() {
    startLoader();
    try {
      const response = await fetch('/api/items');
      if (!response.ok) throw new Error('Could not load items');
    } catch (error) {
      console.error(error);
    } finally {
      stopLoader();
    }
  }
  return <button onClick={refresh}>Refresh items</button>;
}

export default function App() {
  return (
    <LoaderProvider>
      <TopLoader color="#2251e2" />
      <Refresh />
    </LoaderProvider>
  );
}`,
    notes: ['The React entry supports React 18 and 19. Mount one TopLoader inside each LoaderProvider.', 'In a React Router data router, read useNavigation().state inside a route layout. Start when the state becomes non-idle and stop when it returns to idle or the layout unmounts.'],
    extra: { title: 'React Router data router', file: 'RouteProgress.tsx', code: `import { useEffect } from 'react';
import { useNavigation } from 'react-router';
import { useLoader } from '@shavaizali/top-loader/react';

export function RouteProgress() {
  const pending = useNavigation().state !== 'idle';
  const { startLoader, stopLoader } = useLoader();
  useEffect(() => {
    if (!pending) return;
    startLoader();
    return stopLoader;
  }, [pending, startLoader, stopLoader]);
  return null;
}` },
  },
  next: {
    title: 'Next.js', intro: 'The App Router component detects internal link clicks and browser back and forward, then completes when the pathname or search parameters commit.', file: 'app/layout.tsx',
    code: `import type { ReactNode } from 'react';
import TopLoader, { LoaderProvider } from '@shavaizali/top-loader/next';
import '@shavaizali/top-loader/styles.css';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LoaderProvider>
          <TopLoader color="#2251e2" />
          {children}
        </LoaderProvider>
      </body>
    </html>
  );
}`,
    notes: ['Use this entry with the Next.js App Router in Next.js 13–16. The provider and component can be mounted from a Server Component layout.', 'Use useLoader from /next for requests or use React useTransition with startLoader and stopLoader for programmatic push, replace, or refresh. Hash-only and modified link clicks are ignored.', 'Canceled clicks and transitions that never commit clear after 10 seconds. The React entry and core can also be used in Pages Router apps with manual controls.'],
  },
  vue: {
    title: 'Vue Router', intro: 'Track route navigations, guards, and cancellations with Vue Router 4. Browser history and router.push use the same integration.', file: 'main.ts',
    code: `import { createApp } from 'vue';
import { createTopLoader } from '@shavaizali/top-loader';
import { attachVueRouter } from '@shavaizali/top-loader/vue';
import '@shavaizali/top-loader/styles.css';
import App from './App.vue';
import { router } from './router';

const app = createApp(App);
const bar = createTopLoader();
const detach = attachVueRouter(router, bar);

app.onUnmount(() => {
  detach();
  bar.destroy();
});

app.use(router).mount('#app');`,
    notes: ['Register the loader before other global guards if you want those guards covered. The first navigation and hash-only changes are ignored.', 'The example uses Vue 3.5 app.onUnmount. In older Vue 3 apps, call detach and destroy when your root application tears down. Create the loader per app, and attach it only in the browser for SSR.'],
  },
  angular: {
    title: 'Angular Router', intro: 'Subscribe to the Angular Router lifecycle from application configuration. Top Loader settles on success, cancellation, error, or skip.', file: 'app.config.ts',
    code: `import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, inject, PLATFORM_ID, provideAppInitializer } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { createTopLoader } from '@shavaizali/top-loader';
import { attachAngularRouter } from '@shavaizali/top-loader/angular';
import { routes } from './app.routes';

export const appConfig = {
  providers: [
    provideRouter(routes),
    provideAppInitializer(() => {
      if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
      const bar = createTopLoader();
      const detach = attachAngularRouter(inject(Router), bar);
      inject(DestroyRef).onDestroy(() => {
        detach();
        bar.destroy();
      });
    }),
  ],
};`,
    notes: ['Add @import "@shavaizali/top-loader/styles.css"; to your global styles.css, or add the stylesheet to angular.json.', 'The Angular adapter is an ES module. Import it from Angular application code. The core remains available as both ES modules and CommonJS.'],
  },
  svelte: {
    title: 'SvelteKit', intro: 'Use the JavaScript core from your root layout to follow client navigation through SvelteKit’s lifecycle API.', file: 'src/routes/+layout.svelte',
    code: `<script lang="ts">
  import { onMount } from 'svelte';
  import { onNavigate } from '$app/navigation';
  import { createTopLoader, type TopLoaderInstance } from '@shavaizali/top-loader';
  import '@shavaizali/top-loader/styles.css';

  let { children } = $props();
  let bar: TopLoaderInstance | undefined;

  onMount(() => {
    bar = createTopLoader();
    return () => bar?.destroy();
  });

  onNavigate(({ complete }) => {
    // Keep the hook synchronous so Top Loader never delays navigation.
    void bar?.track(() => complete).catch(() => {});
  });
</script>

{@render children()}`,
    notes: ['Use track() directly in a Svelte component for fetches or actions. onNavigate runs for client-side navigation and skips full-page unloads.'],
  },
  solid: {
    title: 'Solid Router', intro: 'Connect the JavaScript core to the router’s pending signal inside the router root.', file: 'RouteProgress.tsx',
    code: `import { createEffect, onCleanup } from 'solid-js';
import { useIsRouting } from '@solidjs/router';
import { createTopLoader } from '@shavaizali/top-loader';
import '@shavaizali/top-loader/styles.css';

export function RouteProgress() {
  const isRouting = useIsRouting();
  const bar = createTopLoader();
  let end: (() => void) | undefined;

  createEffect(() => {
    if (isRouting()) end ??= bar.begin();
    else {
      end?.();
      end = undefined;
    }
  });

  onCleanup(() => bar.destroy());
  return null;
}`,
    notes: ['Mount RouteProgress inside the Solid Router root. useIsRouting follows the router’s pending transition and lazy route resolution.'],
  },
} satisfies Record<string, GuideContent>;

export type Guide = keyof typeof guides;
export const guideNames = Object.keys(guides) as Guide[];
