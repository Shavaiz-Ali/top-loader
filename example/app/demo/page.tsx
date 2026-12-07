'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createTopLoader, type ProgressState, type TopLoaderInstance } from '@shavaizali/top-loader';
import { Code } from '../components/code';
import './playground.css';

type Step = { duration: number; progress?: number };
type Scenario = { name: string; description: string; steps: Step[] };

const idle: ProgressState = { phase: 'idle', progress: 0, controlled: false };
const initial = { color: '#ea4e00', height: 4, speed: 200, showSpinner: true, crawl: true };
const colors = [
  { name: 'Orange', value: initial.color },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Green', value: '#10b981' },
];
const scenarios: Scenario[] = [
  { name: 'Simulate API Call (2s)', description: 'Wait for a response.', steps: [{ duration: 2000 }] },
  {
    name: 'Progressive Loading',
    description: 'Advance in 10% increments.',
    steps: Array.from({ length: 11 }, (_, index) => ({ progress: index * 10, duration: 200 })),
  },
  {
    name: 'Custom Progress Steps',
    description: 'Jump to 30%, 60%, and 90%.',
    steps: [{ progress: 30, duration: 1000 }, { progress: 60, duration: 1000 }, { progress: 90, duration: 500 }],
  },
];

export default function Playground() {
  const target = useRef<HTMLDivElement>(null);
  const bar = useRef<TopLoaderInstance | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [settings, setSettings] = useState(initial);
  const [state, setState] = useState(idle);
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const running = activeScenario !== null;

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

  function simulate({ name, steps }: Scenario) {
    const loader = bar.current;
    if (!loader || timer.current !== null) return;

    setActiveScenario(name);
    loader.start();

    function playStep(index: number) {
      const step = steps[index];
      if (!step) {
        timer.current = null;
        loader?.finish();
        setActiveScenario(null);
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
    setActiveScenario(null);
  }

  function updateSettings<K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) {
    reset();
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function setManualProgress(progress: number) {
    const loader = bar.current;
    if (!loader || running) return;
    if (state.phase !== 'loading') loader.start();
    loader.setProgress(progress);
  }

  const progress = Math.round(state.progress);
  const manual = state.phase === 'loading' && state.controlled && !running;
  const status = state.phase === 'finishing' ? 'Complete' : manual ? 'Manual' : running ? 'Loading' : 'Ready';
  const code = `import { createTopLoader } from '@shavaizali/top-loader';
import '@shavaizali/top-loader/styles.css';

const bar = createTopLoader({
  color: '${settings.color}',
  height: ${settings.height},
  speed: ${settings.speed},
  showSpinner: ${settings.showSpinner},
  crawl: ${settings.crawl},
});`;

  return (
    <section className="shell playground">
      <div className="playground-intro">
        <div>
          <h1>Playground</h1>
          <p className="lede">Run a scenario, tune the loading bar, and copy the setup for your app.</p>
        </div>
        <Link className="button secondary" href="#code-example">Jump to code</Link>
      </div>

      <div className="playground-grid">
        <section className="playground-panel playground-preview" aria-labelledby="playground-preview-title">
          <div className="playground-panel-heading">
            <h2 id="playground-preview-title">Live preview</h2>
            <button type="button" className="button secondary" onClick={reset}>Reset</button>
          </div>
          <div className="playground-browser">
            <div className="playground-browser-bar" aria-hidden="true">
              <span className="playground-window-controls"><i /><i /><i /></span>
              <span className="playground-address">app.local/dashboard</span>
            </div>
            <div ref={target} className="playground-display" style={{ '--preview-color': settings.color } as CSSProperties}>
              <div className="playground-readout">
                <div className="playground-readout-heading">
                  <span className="playground-request"><b>GET</b> /api/items</span>
                  <span className="playground-status" data-phase={state.phase} role="status">{status}</span>
                </div>
                <strong className="playground-percentage">{progress}<span>%</span></strong>
                <div className="playground-meter" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
              </div>
            </div>
          </div>
          <label className="playground-manual">
            <span>Manual progress</span>
            <input type="range" min="0" max="100" value={progress} aria-valuetext={`${progress}%`} disabled={running} onChange={(event) => setManualProgress(Number(event.target.value))} />
            <span className="playground-value" aria-hidden="true">{progress}%</span>
          </label>
          <div className="playground-scenarios">
            <h3>Scenarios</h3>
            <div className="playground-scenario-grid">
              {scenarios.map((scenario) => (
                <button key={scenario.name} type="button" className="playground-scenario" data-running={activeScenario === scenario.name} onClick={() => simulate(scenario)} disabled={running}>
                  <span className="playground-scenario-name">{scenario.name}</span>
                  <span className="playground-scenario-description" aria-hidden="true">{scenario.description}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="playground-navigation">
            <span>Test Next.js navigation</span>
            <Link className="text-link" href="/demo?example=navigation" prefetch={false}>Change query</Link>
          </div>
        </section>

        <aside className="playground-panel playground-settings" aria-labelledby="playground-settings-title">
          <h2 id="playground-settings-title">Loader settings</h2>
          <div className="playground-settings-group">
            <h3>Appearance</h3>
            <div className="playground-color">
              <label className="playground-setting-row">Color
                <span className="playground-color-picker">
                  <span className="playground-value" aria-hidden="true">{settings.color}</span>
                  <input type="color" value={settings.color} onChange={(event) => updateSettings('color', event.target.value)} />
                </span>
              </label>
              <div className="playground-swatches" role="group" aria-label="Color presets">
                {colors.map(({ name, value }) => (
                  <button key={name} type="button" aria-label={name} aria-pressed={settings.color === value} style={{ backgroundColor: value }} onClick={() => updateSettings('color', value)} />
                ))}
              </div>
            </div>
            <label className="playground-range">
              <span className="playground-setting-row">Height <span className="playground-value" aria-hidden="true">{settings.height}px</span></span>
              <input type="range" min="1" max="12" value={settings.height} aria-valuetext={`${settings.height}px`} onChange={(event) => updateSettings('height', Number(event.target.value))} />
            </label>
          </div>
          <div className="playground-settings-group">
            <h3>Behavior</h3>
            <label className="playground-range">
              <span className="playground-setting-row">Speed <span className="playground-value" aria-hidden="true">{settings.speed}ms</span></span>
              <input type="range" min="0" max="600" step="25" value={settings.speed} aria-valuetext={`${settings.speed}ms`} onChange={(event) => updateSettings('speed', Number(event.target.value))} />
            </label>
            <label className="playground-setting-row playground-toggle">Spinner <input type="checkbox" checked={settings.showSpinner} onChange={(event) => updateSettings('showSpinner', event.target.checked)} /></label>
            <label className="playground-setting-row playground-toggle">Automatic crawl <input type="checkbox" checked={settings.crawl} onChange={(event) => updateSettings('crawl', event.target.checked)} /></label>
          </div>
        </aside>
      </div>

      <section className="playground-code" id="code-example" aria-labelledby="playground-code-title">
        <h2 id="playground-code-title">Use this configuration</h2>
        <Code name="loader.ts" code={code} />
      </section>
    </section>
  );
}
