import Link from 'next/link';
import { pageMetadata } from '../seo';

export const metadata = pageMetadata(
  '/about',
  'About',
  'Learn how Top Loader grew from a Next.js navigation indicator into an open-source JavaScript progress bar with framework integrations.',
);

export default function About() {
  return (
    <section className="shell simple-page">
      <p className="eyebrow">Project</p>
      <h1>About Top Loader</h1>
      <p className="lede">Top Loader is an open-source, framework-independent loading indicator for the browser.</p>
      <div className="doc-callout">The project began as a Next.js loader. The same progress engine now powers the standalone JavaScript package and the React and Next.js components.</div>
      <p>Vue Router and Angular Router integrations connect that engine to navigation events. Other frameworks can use the same core to track requests, transitions, and uploads.</p>
      <Link className="button secondary" href="/docs">Read the documentation</Link>
    </section>
  );
}
