import { NavigationCancel, NavigationEnd, NavigationError, NavigationSkipped, NavigationStart, type Router } from '@angular/router';
import type { Routebar } from './core.js';

/** Subscribe to Angular Router events and return a cleanup function. */
export function attachAngularRouter(router: Router, loader: Routebar): () => void {
  let active: { id: number; end: () => void } | undefined;

  const subscription = router.events.subscribe((event) => {
    if (event instanceof NavigationStart) {
      const end = loader.begin();
      active?.end();
      active = { id: event.id, end };
    } else if ((event instanceof NavigationEnd || event instanceof NavigationCancel ||
        event instanceof NavigationError || event instanceof NavigationSkipped) && event.id === active?.id) {
      active.end();
      active = undefined;
    }
  });

  return () => {
    subscription.unsubscribe();
    active?.end();
    active = undefined;
  };
}
