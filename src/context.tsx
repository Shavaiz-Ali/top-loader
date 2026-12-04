"use client";

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useLoaderState } from './hooks/useLoaderState.js';

export interface LoaderContextValue {
  isLoading: boolean;
  progress: number;
  startLoader: () => void;
  stopLoader: () => void;
  setProgress: (progress: number) => void;
}

type LoaderController = ReturnType<typeof useLoaderState>;

interface LoaderControllers {
  manual: LoaderController;
  navigation: LoaderController;
}

const LoaderContext = createContext<LoaderControllers | undefined>(undefined);

export interface LoaderProviderProps {
  children: ReactNode;
}

export function LoaderProvider({ children }: LoaderProviderProps) {
  const manual = useLoaderState();
  const navigation = useLoaderState();

  return (
    <LoaderContext.Provider value={{ manual, navigation }}>
      {children}
    </LoaderContext.Provider>
  );
}

export function useLoaderControllers(): LoaderControllers {
  const context = useContext(LoaderContext);
  if (!context) {
    throw new Error('useLoaderContext must be used within LoaderProvider');
  }
  return context;
}

export function getVisibleLoader({ manual, navigation }: LoaderControllers): LoaderController {
  return manual.state.phase !== 'idle' || manual.state.progress > 0 ? manual : navigation;
}

export function useLoaderContext(): LoaderContextValue {
  const controllers = useLoaderControllers();
  const { startLoader, stopLoader, setProgress } = controllers.manual;
  const { state } = getVisibleLoader(controllers);
  return useMemo(() => ({
    isLoading: state.phase !== 'idle',
    progress: state.progress,
    startLoader,
    stopLoader,
    setProgress,
  }), [state, startLoader, stopLoader, setProgress]);
}
