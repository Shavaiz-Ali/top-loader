"use client";

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createProgressState } from '../progress.js';

export function useLoaderState() {
  const [store] = useState(createProgressState);
  const state = useSyncExternalStore(store.subscribe, store.getState, store.getState);
  useEffect(() => store.reset, [store]);

  return { ...store, state };
}
