import Link from 'next/link';

export const metadata = { title: 'About' };

export default function About() {
  return (
    <section className="shell simple-page">
      <p className="eyebrow">Project</p>
      <h1>About Routebar</h1>
      <p className="lede">Routebar is an open-source, framework-independent loading indicator for the browser.</p>
      <div className="doc-callout">The project began as a Next.js loader. The same progress engine now powers the standalone JavaScript package and the React and Next.js components.</div>
      <p>Vue Router and Angular Router integrations connect that engine to navigation events. Other frameworks can use the same core to track requests, transitions, and uploads.</p>
      <Link className="button secondary" href="/docs">Read the documentation</Link>
    </section>
  );
}
