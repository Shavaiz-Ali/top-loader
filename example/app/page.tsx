import Link from 'next/link';
import { Copy } from './components/copy';
import { HeroPreview } from './components/hero-preview';
import { overview } from './docs/navigation';
import { DocsArticle, DocsShell } from './docs/shell';
import { pageMetadata } from './seo';

export const metadata = pageMetadata(
  '/',
  'Top Loader for JavaScript, Next.js, and React',
  'Add a top loading progress bar for page navigation and async work. Use Top Loader with JavaScript, Next.js, React, Vue Router, or Angular Router.',
);

const install = 'npm install @shavaizali/top-loader';
const integrations = [
  ['JavaScript', 'javascript'],
  ['React', 'react'],
  ['Next.js', 'next'],
  ['Vue', 'vue'],
  ['Angular', 'angular'],
  ['SvelteKit', 'svelte'],
  ['Solid', 'solid'],
];

export default function Home() {
  return (
    <DocsShell>
      <DocsArticle entry={overview} category="Overview" heading="Top Loader for JavaScript">
        <p className="lede">Add a progress bar for page navigation, requests, and uploads. Top Loader works with plain JavaScript and includes integrations for Next.js, React, Vue Router, and Angular Router.</p>
        <h2 id="how-it-works">How Top Loader works</h2>
        <p>The bar starts as soon as work begins and advances while you wait. Let it advance automatically when the duration is unknown, or set the percentage yourself when you can measure progress.</p>
        <h2 id="install">Installation</h2>
        <p>Install the package and import its stylesheet once in your app. The <Link href="/docs#install">installation guide</Link> also covers installing from a local checkout.</p>
        <div className="install-line"><span aria-hidden="true">$</span><code>{install}</code><Copy text={install} label="Copy install command" /></div>
        <h2 id="first-run">Run the live example</h2>
        <p>Run a simulated request to see how the bar behaves while an operation is pending.</p>
        <HeroPreview />
        <h2 id="frameworks">Frameworks</h2>
        <p>Use the JavaScript core directly or follow a guide for your framework.</p>
        <ul className="framework-links">
          {integrations.map(([name, slug]) => <li key={slug}><Link href={`/docs/${slug}`} prefetch={false}>{name}</Link></li>)}
        </ul>
        <h2 id="reference">Customization and API</h2>
        <p>Use the <Link href="/demo">interactive playground</Link> to try different settings, then look up the <Link href="/docs/api">API reference</Link> or style the bar with <Link href="/docs/styling">custom CSS</Link>.</p>
      </DocsArticle>
    </DocsShell>
  );
}
