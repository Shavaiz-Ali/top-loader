import Link from 'next/link';
import { Code } from '../components/code';
import { guideNames, guides } from './content';

export const metadata = { title: 'Get started' };

export default function Docs() {
  return (
    <>
      <p className="eyebrow">Documentation</p>
      <h1>Get started</h1>
      <p className="lede">Routebar shows progress during navigation or async work, with a browser core and framework-specific integrations.</p>
      <h2 id="install">Install</h2>
      <Code name="Terminal" code="npm install @shavaizali/routebar" />
      <p>Until the renamed package is published, build it locally and install the archive from your application.</p>
      <Code name="Repository checkout" code={'npm ci\nnpm pack\n# In your application\nnpm install /path/to/shavaizali-routebar-1.0.0.tgz'} />
      <h2 id="quick-start">Track an operation</h2>
      <Code name="app.js" code={`import { createRoutebar } from '@shavaizali/routebar';
import '@shavaizali/routebar/styles.css';

const bar = createRoutebar({ color: '#2251e2' });

async function loadItems() {
  return bar.track(async () => {
    const response = await fetch('/api/items');
    if (!response.ok) throw new Error('Could not load items');
    return response.json();
  });
}`} />
      <h2 id="frameworks">Framework guides</h2>
      <p>Pick an integration or use the JavaScript core with your router’s lifecycle events.</p>
      <ul>{guideNames.map((slug) => <li key={slug}><Link className="text-link" href={`/docs/${slug}`}>{guides[slug].title}</Link></li>)}</ul>
      <h2 id="migration">Migrating from Next Top Loader</h2>
      <p>Use <code>@shavaizali/routebar/next</code> for the existing Next.js component, provider, and hooks. Update the stylesheet import to <code>@shavaizali/routebar/styles.css</code>. The default package entry now exports <code>createRoutebar</code>.</p>
    </>
  );
}
