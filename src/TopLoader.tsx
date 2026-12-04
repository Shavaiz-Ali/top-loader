"use client";

import { useEffect, Suspense } from 'react';
import { getVisibleLoader, useLoaderControllers } from './context.js';
import type { useLoaderState } from './hooks/useLoaderState.js';
import { useRouteChange } from './hooks/useRouteChange.js';

export interface TopLoaderProps {
  /**
   * Color of the progress bar
   * @default "#29D"
   */
  color?: string;
  
  /**
   * Height of the progress bar in pixels
   * @default 3
   */
  height?: number;
  
  /**
   * Animation speed in milliseconds
   * @default 200
   */
  speed?: number;
  
  /**
   * CSS easing function
   * @default "ease"
   */
  easing?: string;
  
  /**
   * Whether to show shadow below the progress bar
   * @default true
   */
  shadow?: boolean;
  
  /**
   * Whether to show spinner on the right
   * @default true
   */
  showSpinner?: boolean;
  
  /**
   * Initial position of the progress bar (0-1)
   * @default 0.08
   */
  initialPosition?: number;
  
  /**
   * Whether the progress bar should crawl automatically
   * @default true
   */
  crawl?: boolean;
  
  /**
   * Speed of crawling in milliseconds
   * @default 200
   */
  crawlSpeed?: number;
  
  /**
   * Custom z-index for the loader
   * @default 9999
   */
  zIndex?: number;
}

function RouteChangeHandler({ startLoader, stopLoader, reset }: ReturnType<typeof useLoaderState>) {
  useRouteChange(startLoader, stopLoader, reset);
  return null;
}

/** Top loading progress bar for the Next.js App Router. */
export default function TopLoader({
  color = '#29D',
  height = 3,
  speed = 200,
  easing = 'ease',
  shadow = true,
  showSpinner = true,
  initialPosition = 0.08,
  crawl = true,
  crawlSpeed = 200,
  zIndex = 9999,
}: TopLoaderProps) {
  const controllers = useLoaderControllers();
  const { manual, navigation } = controllers;
  const { state, crawlProgress } = getVisibleLoader(controllers);
  const { configure: configureManual } = manual;
  const { configure: configureNavigation, reset: resetNavigation } = navigation;
  const initialProgress = Number.isNaN(initialPosition) ? 8 : Math.min(1, Math.max(0, initialPosition)) * 100;
  const isLoading = state.phase !== 'idle';
  const isCrawling = crawl && state.phase === 'loading' && !state.controlled;
  const { progress } = state;

  useEffect(() => {
    configureManual(initialProgress, speed);
    configureNavigation(initialProgress, speed);
    return () => {
      configureManual(0, 200);
      configureNavigation(0, 200);
    };
  }, [initialProgress, speed, configureManual, configureNavigation]);

  useEffect(() => resetNavigation, [resetNavigation]);

  useEffect(() => {
    if (!isCrawling) return;

    const timer = setInterval(crawlProgress, crawlSpeed);
    return () => clearInterval(timer);
  }, [isCrawling, crawlSpeed, crawlProgress]);

  const boxShadow = shadow
    ? `0 0 10px ${color}, 0 0 5px ${color}`
    : 'none';

  return (
    <>
      <Suspense fallback={null}>
        <RouteChangeHandler {...navigation} />
      </Suspense>
      {(isLoading || progress > 0) && (
        <div
          className="next-top-loader"
          role="progressbar"
          aria-label="Loading"
          aria-valuenow={Math.round(progress)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: `${height}px`,
            background: color,
            boxShadow,
            pointerEvents: 'none',
            transform: `translateX(${progress - 100}%)`,
            transition: `transform ${speed}ms ${easing}`,
            zIndex,
          }}
        />
      )}
      {showSpinner && isLoading && (
        <div
          className="next-top-loader-spinner"
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: '15px',
            right: '15px',
            width: '18px',
            height: '18px',
            border: `2px solid ${color}`,
            borderRadius: '50%',
            borderTopColor: 'transparent',
            pointerEvents: 'none',
            zIndex,
          }}
        />
      )}
    </>
  );
}
