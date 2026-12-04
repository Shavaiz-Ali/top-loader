import { Code } from '../../components/code';
import { api } from '../navigation';
import { DocsArticle } from '../shell';
import { pageMetadata } from '../../seo';

export const metadata = pageMetadata(api.href, 'API Reference', api.description);

const methods = [
  ['start()', 'Start or restart manual loading at the configured initial position.'],
  ['finish()', 'Finish manual loading. The bar stays active while tracked operations are pending.'],
  ['setProgress(percent)', 'Set progress from 0 to 100 and take over from automatic crawl for this run.'],
  ['begin()', 'Return an idempotent callback for ending one operation. The final operation completes the bar.'],
  ['track(work)', 'Run a function and preserve its resolved value or thrown error. The bar settles in either case.'],
  ['reset()', 'Hide immediately and invalidate pending completion callbacks. The instance can be used again.'],
  ['getState()', 'Read the current phase, progress, and whether progress is manually controlled.'],
  ['subscribe(listener)', 'Observe subsequent state changes and get an unsubscribe callback.'],
  ['destroy()', 'Remove the DOM, timers, and subscriptions. This instance cannot be restarted.'],
];
const options = [
  ['color', '#29d', 'CSS color of the bar and spinner.'],
  ['height', '3', 'Bar height in pixels.'],
  ['speed', '200', 'Transition and completion duration in milliseconds.'],
  ['easing', 'ease', 'CSS timing function.'],
  ['shadow', 'true', 'Show the glow around the bar.'],
  ['showSpinner', 'true', 'Show the spinner while the loader is active.'],
  ['initialPosition', '0.08', 'Initial position as a fraction between 0 and 1.'],
  ['crawl', 'true', 'Advance automatically toward 90% until manually set or completed.'],
  ['crawlSpeed', '200', 'Milliseconds between crawl updates.'],
  ['zIndex', '9999', 'Stacking order of the indicator.'],
  ['label', 'Loading', 'Accessible label for the core progress bar.'],
  ['target', 'document.body', 'Optional parent for the core indicator. Use CSS to change its positioning.'],
  ['className', '—', 'Custom CSS class for the bar.'],
  ['spinnerClassName', '—', 'Custom CSS class for the spinner.'],
];

export default function Api() {
  return (
    <DocsArticle entry={api} category="Reference">
      <p className="lede">Create one loader for your app or mount independent instances in different parts of the page.</p>
      <Code name="TypeScript" code={'import { createTopLoader, type TopLoaderOptions } from \'@shavaizali/top-loader\';\n\nconst options: TopLoaderOptions = { speed: 160, showSpinner: false };\nconst bar = createTopLoader(options);'} />
      <h2 id="methods">Core methods</h2>
      <div className="table-scroll"><table><thead><tr><th scope="col">Method</th><th scope="col">Behavior</th></tr></thead>
        <tbody>{methods.map(([name, description]) => <tr key={name}><td><code>{name}</code></td><td>{description}</td></tr>)}</tbody>
      </table></div>
      <h2 id="options">Options</h2>
      <div className="table-scroll"><table><thead><tr><th scope="col">Option</th><th scope="col">Default</th><th scope="col">Behavior</th></tr></thead>
        <tbody>{options.map(([name, value, description]) => <tr key={name}><td><code>{name}</code></td><td><code>{value}</code></td><td>{description}</td></tr>)}</tbody>
      </table></div>
      <h2 id="react">React and Next.js APIs</h2>
      <p>Use <code>LoaderProvider</code> and <code>TopLoader</code> from the framework entry. The component accepts the appearance options and both custom CSS classes.</p>
      <p><code>useLoader()</code> exposes <code>startLoader()</code>, <code>stopLoader()</code>, and <code>setProgress(percent)</code>. <code>useTopLoader()</code> also exposes the visible <code>isLoading</code> and <code>progress</code>.</p>
      <h2 id="cleanup">Cleanup</h2>
      <p>Router adapters return an unsubscribe function. Call it before destroying the associated loader so the router can release its handlers.</p>
    </DocsArticle>
  );
}
