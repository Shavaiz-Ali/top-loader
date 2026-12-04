import { createProgressState, duration, initialPercent, type ProgressState } from './progress.js';

export interface LoadlineOptions {
  color?: string;
  height?: number;
  speed?: number;
  easing?: string;
  shadow?: boolean;
  showSpinner?: boolean;
  /** Initial fraction between 0 and 1. */
  initialPosition?: number;
  crawl?: boolean;
  crawlSpeed?: number;
  zIndex?: number;
  label?: string;
  target?: HTMLElement;
  className?: string;
  spinnerClassName?: string;
}

export interface Loadline {
  start(): void;
  finish(): void;
  setProgress(progress: number): void;
  begin(): () => void;
  track<T>(work: () => T | PromiseLike<T>): Promise<T>;
  reset(): void;
  destroy(): void;
  getState(): ProgressState;
  subscribe(listener: (state: ProgressState) => void): () => void;
}

export function createLoadline({
  color = '#29d', height = 3, speed = 200, easing = 'ease', shadow = true,
  showSpinner = true, initialPosition = 0.08, crawl = true, crawlSpeed = 200,
  zIndex = 9999, label = 'Loading', target, className, spinnerClassName,
}: LoadlineOptions = {}): Loadline {
  const store = createProgressState();
  const animationSpeed = duration(speed, 200);
  store.configure(initialPercent(initialPosition), animationSpeed);

  const document = target?.ownerDocument ?? (typeof globalThis.document === 'undefined' ? undefined : globalThis.document);
  const pending = new Set<symbol>();
  let manual = false;
  let destroyed = false;
  let bar: HTMLElement | undefined;
  let spinner: HTMLElement | undefined;
  let crawlTimer: ReturnType<typeof setInterval> | undefined;

  function render() {
    const parent = target ?? document?.body;
    const state = store.getState();
    const visible = state.phase !== 'idle' || state.progress > 0;

    if (visible && parent && document) {
      if (!bar) {
        bar = document.createElement('div');
        bar.className = className ? `loadline ${className}` : 'loadline';
        bar.setAttribute('role', 'progressbar');
        bar.setAttribute('aria-label', label);
        bar.style.setProperty('--_loadline-color', color);
        bar.style.setProperty('--_loadline-height', `${duration(height, 3)}px`);
        bar.style.setProperty('--loadline-speed', `${animationSpeed}ms`);
        bar.style.setProperty('--loadline-easing', easing);
        bar.style.setProperty('--loadline-z-index', String(zIndex));
        if (shadow) bar.classList.add('loadline-shadow');
        parent.append(bar);
      }
      bar.style.setProperty('--loadline-offset', `${state.progress - 100}%`);
      bar.setAttribute('aria-valuenow', String(Math.round(state.progress)));

      if (showSpinner && state.phase !== 'idle' && !spinner) {
        spinner = document.createElement('div');
        spinner.className = spinnerClassName ? `loadline-spinner ${spinnerClassName}` : 'loadline-spinner';
        spinner.setAttribute('aria-hidden', 'true');
        spinner.style.setProperty('--_loadline-color', color);
        spinner.style.setProperty('--loadline-z-index', String(zIndex));
        parent.append(spinner);
      }
    } else {
      bar?.remove();
      bar = undefined;
    }

    if (state.phase === 'idle') {
      spinner?.remove();
      spinner = undefined;
    }

    if (parent && crawl && state.phase === 'loading' && !state.controlled) {
      crawlTimer ??= setInterval(store.crawlProgress, duration(crawlSpeed, 200, 16));
    } else {
      clearInterval(crawlTimer);
      crawlTimer = undefined;
    }
  }

  const unsubscribe = store.subscribe(render);
  const subscriptions = new Set<() => void>();

  function reset() {
    pending.clear();
    manual = false;
    store.reset();
  }

  function begin() {
    const token = Symbol();
    if (!destroyed) {
      pending.add(token);
      if (!manual && pending.size === 1) store.startLoader();
    }

    return () => {
      if (pending.delete(token) && pending.size === 0 && !manual) store.stopLoader();
    };
  }

  return {
    start() {
      if (destroyed) return;
      manual = true;
      store.startLoader();
    },
    finish() {
      manual = false;
      if (!destroyed && pending.size === 0) store.stopLoader();
    },
    setProgress(progress) {
      if (!destroyed) store.setProgress(progress);
    },
    begin,
    async track(work) {
      const end = begin();
      try {
        return await work();
      } finally {
        end();
      }
    },
    reset,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      for (const remove of subscriptions) remove();
      reset();
      unsubscribe();
    },
    getState: store.getState,
    subscribe(listener) {
      if (destroyed) return () => {};
      const unsubscribeListener = store.subscribe(() => listener(store.getState()));
      function remove() {
        unsubscribeListener();
        subscriptions.delete(remove);
      }
      subscriptions.add(remove);
      return remove;
    },
  };
}
