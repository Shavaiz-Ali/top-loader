"use client";

import { useLoaderControllers, type LoaderContextValue } from '../context.js';

export function useLoader(): Pick<LoaderContextValue, 'startLoader' | 'stopLoader' | 'setProgress'> {
  const { manual: { startLoader, stopLoader, setProgress } } = useLoaderControllers();
  
  return {
    startLoader,
    stopLoader,
    setProgress,
  };
}
