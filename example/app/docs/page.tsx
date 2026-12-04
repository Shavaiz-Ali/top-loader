import Link from 'next/link';
import { Code } from '../components/code';
import { HeroPreview } from '../components/hero-preview';
import { guideNames, guides } from './content';
import { gettingStarted } from './navigation';
import { DocsArticle } from './shell';
import { pageMetadata } from '../seo';

export const metadata = pageMetadata(gettingStarted.href, 'Install the JavaScript Progress Bar', gettingStarted.description);

export default function Docs() {
  return (
    <DocsArticle entry={gettingStarted} category="Overview">
      <p className="lede">Show progress during navigation or asynchronous work, using plain JavaScript or a framework integration.</p>
      <h2 id="install">Install</h2>
      <Code name="Terminal" code="npm install @shavaizali/top-loader" />
      <p>To try an unreleased checkout, build it locally and install the archive from your application.</p>
      <Code name="Repository checkout" code={'npm ci\nnpm pack\n# In your application, use the filename printed by npm pack\nnpm install /path/to/shavaizali-top-loader-VERSION.tgz'} />
      <h2 id="quick-start">Track an operation</h2>
      <Code name="app.js" code={`import { createTopLoader } from '@shavaizali/top-loader';
import '@shavaizali/top-loader/styles.css';

const bar = createTopLoader({ color: '#2251e2' });

async function loadItems() {
  return bar.track(async () => {
    const response = await fetch('/api/items');
    if (!response.ok) throw new Error('Could not load items');
    return response.json();
  });
}`} />
      <h2 id="live-example">Live example</h2>
      <HeroPreview />
      <h2 id="frameworks">Framework guides</h2>
      <p>Pick an integration or use the JavaScript core with your router’s lifecycle events.</p>
      <ul>{guideNames.map((slug) => <li key={slug}><Link className="text-link" href={`/docs/${slug}`}>{guides[slug].title}</Link></li>)}</ul>
      <h2 id="migration">Migrating from Next Top Loader</h2>
      <p>Use <code>@shavaizali/top-loader/next</code> for the existing Next.js component, provider, and hooks. Update the stylesheet import to <code>@shavaizali/top-loader/styles.css</code>. The default package entry now exports <code>createTopLoader</code>.</p>
    </DocsArticle>
  );
}
