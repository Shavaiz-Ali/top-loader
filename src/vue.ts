import { START_LOCATION, type RouteLocationNormalized, type Router } from 'vue-router';
import type { Loadline } from './core.js';

/** Attach before installing Vue Router so this guard runs before application guards. */
export function attachVueRouter(router: Router, loader: Loadline): () => void {
  let active: { to: RouteLocationNormalized; end: () => void } | undefined;

  function finish(to: RouteLocationNormalized) {
    if (active?.to !== to) return;
    active.end();
    active = undefined;
  }

  const removeBefore = router.beforeEach((to, from) => {
    if (from === START_LOCATION || to.fullPath === from.fullPath) return;
    if (to.path === from.path && to.fullPath.split('#')[0] === from.fullPath.split('#')[0]) {
      active?.end();
      active = undefined;
      return;
    }

    const end = loader.begin();
    active?.end();
    active = { to, end };
  });
  const removeAfter = router.afterEach(finish);
  const removeError = router.onError((_error, to) => finish(to));

  return () => {
    removeBefore();
    removeAfter();
    removeError();
    active?.end();
    active = undefined;
  };
}
