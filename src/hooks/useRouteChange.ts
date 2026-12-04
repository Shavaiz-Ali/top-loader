"use client";

import { useCallback, useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation.js';

const navigationTimeout = 10_000;

function routeKey(url: URL) {
  return `${url.pathname.replace(/\/$/, '')}?${url.searchParams}`;
}

export function useRouteChange(start: () => void, finish: () => void, reset: () => void) {
  const pathname = usePathname();
  const query = useSearchParams()?.toString();
  const committedRoute = useRef<string | null>(null);
  const historyRoute = useRef<string | null>(null);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPending = useCallback(() => {
    if (pending.current === null) return false;

    clearTimeout(pending.current);
    pending.current = null;
    return true;
  }, []);

  useEffect(() => {
    if (pathname === null) return;

    const route = routeKey(new URL(window.location.href));
    committedRoute.current = route;
    if (clearPending()) finish();

    historyRoute.current ??= route;
    // Next.js can commit a cached history entry before our popstate listener runs.
    const timer = setTimeout(() => { historyRoute.current = route; }, 0);
    return () => clearTimeout(timer);
  }, [pathname, query, clearPending, finish]);

  useEffect(() => {
    function beginNavigation() {
      clearPending();
      start();
      // A canceled click or failed transition may never commit a new route.
      pending.current = setTimeout(() => {
        pending.current = null;
        reset();
      }, navigationTimeout);
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || !(event.target instanceof Element)) return;

      const anchor = event.target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download')) return;

      const target = anchor.target || document.querySelector('base[target]')?.getAttribute('target');
      if (target && target.toLowerCase() !== '_self') return;

      let destination: URL;
      try {
        destination = new URL(anchor.href);
      } catch {
        return;
      }
      const current = new URL(window.location.href);
      if (destination.origin === current.origin && destination.protocol === current.protocol &&
          routeKey(destination) !== routeKey(current)) {
        beginNavigation();
      }
    }

    function onPopState() {
      const destination = routeKey(new URL(window.location.href));
      if (historyRoute.current === destination) return;

      historyRoute.current = destination;
      beginNavigation();
      if (committedRoute.current === destination && clearPending()) finish();
    }

    function onPageHide() {
      clearPending();
      reset();
    }

    // Capture the navigation intent before Next.js handles the link or history event.
    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPopState, true);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      clearPending();
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPopState, true);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [start, finish, reset, clearPending]);
}
