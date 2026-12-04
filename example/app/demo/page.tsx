'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createTopLoader, type ProgressState, type TopLoaderInstance } from '@shavaizali/top-loader';
import { Code } from '../components/code';

type Step = { duration: number; progress?: number };
const idle: ProgressState = { phase: 'idle', progress: 0, controlled: false };
const initial = { color: '#ea4e00', height: 4, speed: 200, showSpinner: true, crawl: true };

export default function Playground() {
  const target = useRef<HTMLDivElement>(null);
  const bar = useRef<TopLoaderInstance | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [settings, setSettings] = useState(initial);
  const [state, setState] = useState(idle);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!target.current) return;
    const loader = createTopLoader({ ...settings, target: target.current, label: 'Playground loading' });
    bar.current = loader;
    const unsubscribe = loader.subscribe(setState);

    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = null;
      unsubscribe();
      loader.destroy();
      bar.current = null;
    };
  }, [settings]);

  function simulate(steps: Step[]) {
    const loader = bar.current;
    if (!loader || timer.current !== null) return;

    setRunning(true);
    loader.start();

    function playStep(index: number) {
      const step = steps[index];
      if (!step) {
        timer.current = null;
        loader?.finish();
        setRunning(false);
        return;
      }
      if (step.progress !== undefined) loader?.setProgress(step.progress);
      timer.current = setTimeout(() => playStep(index + 1), step.duration);
    }

    playStep(0);
  }

  function reset() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    bar.current?.reset();
    setRunning(false);
  }

  function updateSettings<K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) {
    reset();
    setSettings((current) => ({ ...current, [key]: value }));
  }

  const code = `const bar = createTopLoader({\n  color: '${settings.color}',\n  height: ${settings.height},\n  speed: ${settings.speed},\n  showSpinner: ${settings.showSpinner},\n  crawl: ${settings.crawl},\n});`;

  return (
    <section className="shell demo">
      <p className="eyebrow">Live demo</p>
      <h1>Playground</h1>
      <p className="lede">Customize a loader, then run a simulated request or set exact progress values.</p>
      <div className="playground-grid">
        <div className="playground-main">
          <div ref={target} className="playground-display">
            <strong className="display-value">{Math.round(state.progress)}%</strong>
            <span className="display-label" role="status">{state.phase === 'idle' ? 'Ready' : state.phase === 'loading' ? 'Loading' : 'Complete'}</span>
          </div>
          <div className="playground-actions">
            <button type="button" className="button primary" onClick={() => simulate([{ duration: 2000 }])} disabled={running}>Simulate API Call (2s)</button>
            <button type="button" className="button secondary" onClick={() => simulate(Array.from({ length: 11 }, (_, index) => ({ progress: index * 10, duration: 200 })))} disabled={running}>Progressive Loading</button>
            <button type="button" className="button secondary" onClick={() => simulate([{ progress: 30, duration: 1000 }, { progress: 60, duration: 1000 }, { progress: 90, duration: 500 }])} disabled={running}>Custom Progress Steps</button>
            <button type="button" className="button secondary" onClick={reset}>Reset</button>
          </div>
        </div>
        <aside className="playground-controls" aria-label="Loader settings">
          <h2>Appearance</h2>
          <div className="settings-grid">
            <label className="setting">Color <input type="color" value={settings.color} onChange={(event) => updateSettings('color', event.target.value)} /></label>
            <label className="setting">Height ({settings.height}px) <input type="range" min="1" max="12" value={settings.height} onChange={(event) => updateSettings('height', Number(event.target.value))} /></label>
            <label className="setting">Speed ({settings.speed}ms) <input type="range" min="0" max="600" step="25" value={settings.speed} onChange={(event) => updateSettings('speed', Number(event.target.value))} /></label>
            <label className="setting">Spinner <input type="checkbox" checked={settings.showSpinner} onChange={(event) => updateSettings('showSpinner', event.target.checked)} /></label>
            <label className="setting">Automatic crawl <input type="checkbox" checked={settings.crawl} onChange={(event) => updateSettings('crawl', event.target.checked)} /></label>
          </div>
        </aside>
      </div>
      <div className="demo-links">
        <span>Test Next.js navigation</span>
        <Link className="text-link" href="/demo?example=navigation" prefetch={false}>Change query</Link>
        <Link className="text-link" href="#code-example">Jump to code</Link>
      </div>
      <div id="code-example"><Code name="Current configuration" code={code} /></div>
    </section>
  );
}
