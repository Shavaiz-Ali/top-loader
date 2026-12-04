import Link from 'next/link';
import { pageMetadata } from '../seo';

export const metadata = pageMetadata(
  '/contact',
  'Support',
  'Get help with Top Loader, find framework guides, or file a GitHub issue with your configuration and a minimal reproduction.',
);

export default function Contact() {
  return (
    <section className="shell simple-page">
      <p className="eyebrow">Project</p>
      <h1>Support</h1>
      <p className="lede">If Top Loader behaves unexpectedly, open an issue with your framework version, the loader configuration, and a minimal reproduction.</p>
      <div className="hero-actions">
        <a className="button primary" href="https://github.com/Shavaiz-Ali/next-top-loader/issues">GitHub issues</a>
        <Link className="button secondary" href="/docs">Read the documentation</Link>
      </div>
    </section>
  );
}
