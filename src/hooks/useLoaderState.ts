"use client";

import { useCallback, useEffect, useRef, useState } from 'react';

const idle = { phase: 'idle', progress: 0, controlled: false } as const;

interface LoaderState {
  phase: 'idle' | 'loading' | 'finishing';
  progress: number;
  controlled: boolean;
}

export function useLoaderState() {
  const [state, setState] = useState<LoaderState>(idle);
  const settings = useRef({ initialProgress: 0, finishDuration: 200 });

  const configure = useCallback((initialProgress: number, finishDuration: number) => {
    settings.current = { initialProgress, finishDuration };
  }, []);

  useEffect(() => {
    if (state.phase !== 'finishing') return;

    const timer = setTimeout(() => {
      setState((current) => current === state ? idle : current);
    }, settings.current.finishDuration);
    return () => clearTimeout(timer);
  }, [state]);

  const reset = useCallback(() => {
    setState(idle);
  }, []);

  const startLoader = useCallback(() => {
    setState({ phase: 'loading', progress: settings.current.initialProgress, controlled: false });
  }, []);

  const stopLoader = useCallback(() => {
    setState((current) => {
      if (current.phase === 'finishing' || (current.phase === 'idle' && !current.progress)) {
        return current;
      }

      return { phase: 'finishing', progress: 100, controlled: false };
    });
  }, []);

  const setProgress = useCallback((progress: number) => {
    if (Number.isNaN(progress)) return;
    setState((current) => current.phase === 'finishing'
      ? current
      : { ...current, progress: Math.min(100, Math.max(0, progress)), controlled: true });
  }, []);

  const crawlProgress = useCallback(() => {
    const step = 0.02 + Math.random() * 0.08;
    setState((current) => {
      const { progress } = current;
      if (current.phase !== 'loading' || current.controlled || progress >= 90) return current;

      return { ...current, progress: progress + (90 - progress) * step };
    });
  }, []);

  return { state, startLoader, stopLoader, setProgress, crawlProgress, reset, configure };
}
