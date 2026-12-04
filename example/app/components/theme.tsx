'use client';

import { DocsIcon } from './docs-icon';

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const dark = getComputedStyle(root).colorScheme === 'dark';
    const next = dark ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('loadline-theme', next); } catch { /* The theme still applies for this visit. */ }
  }

  return <button className="theme-toggle" type="button" onClick={toggle} aria-label="Toggle color theme"><DocsIcon name="theme" /></button>;
}
