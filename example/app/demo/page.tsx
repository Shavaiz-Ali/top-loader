'use client';

import { useLoader } from "@shavaizali/next-top-loader";
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type ProgressStep = { duration: number; progress?: number };

export default function Demo() {
  const { startLoader, stopLoader, setProgress } = useLoader();
  const [isLoading, setIsLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      stopLoader();
    }
  }, [stopLoader]);

  function simulate(steps: ProgressStep[]) {
    if (timer.current !== null) return;

    setIsLoading(true);
    startLoader();

    function playStep(index: number) {
      const step = steps[index];
      if (!step) {
        timer.current = null;
        stopLoader();
        setIsLoading(false);
        return;
      }

      if (step.progress !== undefined) setProgress(step.progress);
      timer.current = setTimeout(() => playStep(index + 1), step.duration);
    }

    playStep(0);
  }

  return (
    <div>
      <div className="content-section">
        <h2>Interactive Demo</h2>
        <p>
          Click the buttons below to see manual loader triggering in action. This is useful for
          showing progress during API calls, form submissions, or any async operation.
        </p>

        <div style={{ marginTop: '2rem' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Manual Triggers</h3>
          
          <div className="button-group" style={{ justifyContent: 'flex-start' }}>
            <button 
              className="button" 
              onClick={() => simulate([{ duration: 2000 }])}
              disabled={isLoading}
            >
              Simulate API Call (2s)
            </button>
            
            <button 
              className="button" 
              onClick={() => simulate(Array.from({ length: 11 }, (_, index) => ({
                progress: index * 10,
                duration: 200,
              })))}
              disabled={isLoading}
            >
              Progressive Loading
            </button>
            
            <button 
              className="button" 
              onClick={() => simulate([
                { progress: 30, duration: 1000 },
                { progress: 60, duration: 1000 },
                { progress: 90, duration: 500 },
              ])}
              disabled={isLoading}
            >
              Custom Progress Steps
            </button>
          </div>
        </div>

        <div style={{ marginTop: '3rem' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Navigation Triggers</h3>
          <div className="button-group" style={{ justifyContent: 'flex-start' }}>
            <Link className="button" href="/demo?example=navigation" prefetch={false}>Change query</Link>
            <Link className="button" href="#code-example">Jump to code</Link>
          </div>
        </div>

        <div id="code-example" style={{ marginTop: '3rem' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Code Example</h3>
          <pre><code>{`'use client';

import { useLoader } from '@shavaizali/next-top-loader';

function MyComponent() {
  const { startLoader, stopLoader } = useLoader();

  const handleClick = async () => {
    startLoader();
    
    try {
      await fetch('/api/data');
    } finally {
      stopLoader();
    }
  };

  return (
    <button onClick={handleClick}>
      Load Data
    </button>
  );
}`}</code></pre>
        </div>

        <div style={{ marginTop: '3rem' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>With Progress Control</h3>
          <pre><code>{`'use client';

import { useLoader } from '@shavaizali/next-top-loader';

function UploadComponent() {
  const { startLoader, stopLoader, setProgress } = useLoader();

  const handleUpload = async (file) => {
    startLoader();
    
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      setProgress(i);
      await uploadChunk(file, i);
    }
    
    stopLoader();
  };

  return <input type="file" onChange={handleUpload} />;
}`}</code></pre>
        </div>

        <div style={{ marginTop: '3rem', padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
          <h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>💡 Tip</h4>
          <p style={{ opacity: 0.9 }}>
            The loader automatically detects route changes, but you can also trigger it manually
            for any async operation. This gives you full control over when and how to show loading
            states to your users.
          </p>
        </div>
      </div>
    </div>
  );
}
