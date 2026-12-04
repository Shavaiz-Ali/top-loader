'use client';

import { useEffect, useRef, useState } from 'react';
import { createTopLoader, type TopLoaderInstance } from '@shavaizali/top-loader';

export function HeroPreview() {
  const target = useRef<HTMLDivElement>(null);
  const loader = useRef<TopLoaderInstance | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [run, setRun] = useState<'ready' | 'loading' | 'done'>('ready');

  useEffect(() => {
    if (!target.current) return;
    const instance = createTopLoader({ target: target.current, color: 'var(--accent)', crawlSpeed: 100, showSpinner: false, shadow: false, label: 'Preview loading' });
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
    <div className="hero-console" aria-label="Top Loader example">
      <div className="console-header"><strong>Live example</strong><span className="console-file">top-loader.js</span></div>
      <div className="console-stage" ref={target}>
        <div className="preview-rail" aria-hidden="true" />
        <div className="console-code"><pre><code>
          <span className="keyword">import</span>{' { createTopLoader } '}<span className="keyword">from</span>{'\n  '}<span className="literal">&apos;@shavaizali/top-loader&apos;</span>{';\n\n'}
          <span className="keyword">const</span>{' bar = createTopLoader();\n'}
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
