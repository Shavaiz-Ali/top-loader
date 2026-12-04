"use client";

import { Suspense } from 'react';
import { useLoaderControllers } from './context.js';
import { useRouteChange } from './hooks/useRouteChange.js';
import ReactTopLoader, { type TopLoaderProps } from './TopLoader.js';

export { LoaderProvider, useLoader, useLoaderContext, useTopLoader } from './react.js';
export type { LoaderContextValue, LoaderProviderProps, TopLoaderProps } from './react.js';

function RouteChangeHandler() {
  const { navigation: { startLoader, stopLoader, reset } } = useLoaderControllers();
  useRouteChange(startLoader, stopLoader, reset);
  return null;
}

export function TopLoader(props: TopLoaderProps) {
  return (
    <>
      <Suspense fallback={null}><RouteChangeHandler /></Suspense>
      <ReactTopLoader {...props} />
    </>
  );
}

export default TopLoader;
