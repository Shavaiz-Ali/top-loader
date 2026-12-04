'use client';

import { useEffect, useRef, useState } from 'react';
import { createRoutebar, type Routebar } from '@shavaizali/routebar';

export function HeroPreview() {
  const target = useRef<HTMLDivElement>(null);
  const loader = useRef<Routebar | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [run, setRun] = useState<'ready' | 'loading' | 'done'>('ready');

  useEffect(() => {
    if (!target.current) return;
    const instance = createRoutebar({ target: target.current, color: '#2251e2', crawlSpeed: 100, showSpinner: false, shadow: false, label: 'Preview loading' });
    loader.current = instance;
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
      instance.destroy();
      loader.current = null;
    };
  }, []);

  function runPreview() {
    if (!loader.current || run === 'loading') return;
    loader.current.start();
    setRun('loading');
    timer.current = setTimeout(() => {
      loader.current?.finish();
      timer.current = null;
      setRun('done');
    }, 1300);
  }

  return (
    <div className="hero-console" aria-label="Routebar example">
      <div className="console-header"><strong>Live example</strong><span className="console-file">routebar.js</span></div>
      <div className="console-stage" ref={target}>
        <div className="preview-rail" aria-hidden="true" />
        <div className="console-code"><pre><code>
          <span className="keyword">import</span>{' { createRoutebar } '}<span className="keyword">from</span>{'\n  '}<span className="literal">&apos;@shavaizali/routebar&apos;</span>{';\n\n'}
          <span className="keyword">const</span>{' bar = createRoutebar();\n'}
          <span className="keyword">await</span>{' bar.track(loadPage);'}
        </code></pre></div>
      </div>
      <div className="console-footer">
        <p aria-live="polite" data-state={run}><span className="status-dot" />{run === 'ready' ? 'Ready to run' : run === 'loading' ? 'Loading…' : 'Completed'}</p>
        <button type="button" onClick={runPreview} disabled={run === 'loading'}><span className="play-icon" aria-hidden="true" /> Run example</button>
      </div>
    </div>
  );
}
