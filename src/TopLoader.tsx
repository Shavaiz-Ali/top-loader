"use client";

import { useEffect, type CSSProperties } from 'react';
import { getVisibleLoader, useLoaderControllers } from './context.js';
import { duration, initialPercent } from './progress.js';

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
  className?: string;
  spinnerClassName?: string;
}

/** Top loading progress bar for React applications. */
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
  className = '',
  spinnerClassName = '',
}: TopLoaderProps) {
  const controllers = useLoaderControllers();
  const { manual, navigation } = controllers;
  const { state, crawlProgress } = getVisibleLoader(controllers);
  const { configure: configureManual } = manual;
  const { configure: configureNavigation, reset: resetNavigation } = navigation;
  const initialProgress = initialPercent(initialPosition);
  const animationSpeed = duration(speed, 200);
  const isLoading = state.phase !== 'idle';
  const isCrawling = crawl && state.phase === 'loading' && !state.controlled;
  const { progress } = state;

  useEffect(() => {
    configureManual(initialProgress, animationSpeed);
    configureNavigation(initialProgress, animationSpeed);
    return () => {
      configureManual(0, 200);
      configureNavigation(0, 200);
    };
  }, [initialProgress, animationSpeed, configureManual, configureNavigation]);

  useEffect(() => resetNavigation, [resetNavigation]);

  useEffect(() => {
    if (!isCrawling) return;

    const timer = setInterval(crawlProgress, duration(crawlSpeed, 200, 16));
    return () => clearInterval(timer);
  }, [isCrawling, crawlSpeed, crawlProgress]);

  const appearance = {
    '--_loadline-color': color,
    '--loadline-z-index': zIndex,
  };

  return (
    <>
      {(isLoading || progress > 0) && (
        <div
          className={`loadline next-top-loader${shadow ? ' loadline-shadow' : ''} ${className}`}
          role="progressbar"
          aria-label="Loading"
          aria-valuenow={Math.round(progress)}
          style={{ ...appearance,
            '--_loadline-height': `${duration(height, 3)}px`,
            '--loadline-offset': `${progress - 100}%`,
            '--loadline-speed': `${animationSpeed}ms`,
            '--loadline-easing': easing,
          } as CSSProperties}
        />
      )}
      {showSpinner && isLoading && (
        <div
          className={`loadline-spinner next-top-loader-spinner ${spinnerClassName}`}
          aria-hidden="true"
          style={appearance as CSSProperties}
        />
      )}
    </>
  );
}
