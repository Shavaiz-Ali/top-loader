export interface ProgressState {
  readonly phase: 'idle' | 'loading' | 'finishing';
  readonly progress: number;
  readonly controlled: boolean;
}

const idle: ProgressState = Object.freeze({ phase: 'idle', progress: 0, controlled: false });

export function initialPercent(position: number) {
  return Number.isFinite(position) ? Math.min(1, Math.max(0, position)) * 100 : 8;
}

export function duration(value: number, fallback: number, minimum = 0) {
  return Number.isFinite(value) ? Math.min(2_147_483_647, Math.max(minimum, value)) : fallback;
}

export function createProgressState() {
  let state = idle;
  let initialProgress = 0;
  let finishDuration = 200;
  let finishTimer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  function publish(next: ProgressState) {
    if (state === next) return;
    state = Object.freeze(next);
    for (const listener of listeners) listener();
  }

  function cancelFinish() {
    clearTimeout(finishTimer);
    finishTimer = undefined;
  }

  function reset() {
    cancelFinish();
    publish(idle);
  }

  function startLoader() {
    cancelFinish();
    publish({ phase: 'loading', progress: initialProgress, controlled: false });
  }

  function stopLoader() {
    if (state.phase === 'finishing' || (state.phase === 'idle' && state.progress === 0)) return;

    const completed: ProgressState = { phase: 'finishing', progress: 100, controlled: false };
    finishTimer = setTimeout(() => { if (state === completed) reset(); }, finishDuration);
    publish(completed);
  }

  function setProgress(progress: number) {
    if (state.phase === 'finishing' || Number.isNaN(progress)) return;
    publish({ ...state, progress: Math.min(100, Math.max(0, progress)), controlled: true });
  }

  function crawlProgress() {
    const { progress } = state;
    if (state.phase !== 'loading' || state.controlled || progress >= 90) return;

    const step = 0.02 + Math.random() * 0.08;
    publish({ ...state, progress: progress + (90 - progress) * step });
  }

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    configure(initial: number, speed: number) {
      initialProgress = initial;
      finishDuration = duration(speed, 200);
    },
    startLoader, stopLoader, setProgress, crawlProgress, reset,
  };
}
