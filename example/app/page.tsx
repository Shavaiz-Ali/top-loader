import Link from 'next/link';
import { Copy } from './components/copy';
import { HeroPreview } from './components/hero-preview';

const install = 'npm install @shavaizali/routebar';
const integrations = [
  ['JavaScript', 'javascript', 'JS', 'javascript'],
  ['React', 'react', 'Re', 'react'],
  ['Next.js', 'next', 'N', 'next'],
  ['Vue', 'vue', 'V', 'vue'],
  ['Angular', 'angular', 'A', 'angular'],
  ['SvelteKit', 'svelte', 'S', 'svelte'],
  ['Solid', 'solid', 'So', 'solid'],
];

export default function Home() {
  return (
    <>
      <section className="shell hero" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <p className="eyebrow">Open-source JavaScript library</p>
          <h1 id="hero-heading">One progress bar.<br /><em>Any framework.</em></h1>
          <p className="hero-description">Give users instant feedback during navigation and async work. Use a router integration or plug the JavaScript core into your own app.</p>
          <div className="hero-actions">
            <Link className="button primary" href="/docs">Get started</Link>
            <Link className="button secondary" href="/demo">Try the playground</Link>
          </div>
          <div className="install-line"><span aria-hidden="true">$</span><code>{install}</code><Copy text={install} label="Copy install command" /></div>
        </div>
        <HeroPreview />
      </section>
      <section className="shell integrations" aria-labelledby="integrations-heading">
        <div className="section-heading"><h2 id="integrations-heading">Choose your stack</h2><Link href="/docs">Browse all guides</Link></div>
        <div className="framework-grid">
          {integrations.map(([name, slug, mark, style]) => (
            <Link key={slug} href={`/docs/${slug}`} prefetch={false}><span className={`framework-mark ${style}`} aria-hidden="true">{mark}</span>{name}</Link>
          ))}
        </div>
      </section>
      <section className="shell capabilities" aria-label="Routebar capabilities">
        <article><h2>Connect to your router</h2><p>Show progress during navigation, including programmatic redirects and canceled transitions where your router exposes those events.</p><Link className="text-link" href="/docs#frameworks">Find your integration</Link></article>
        <article><h2>Track any async task</h2><p>Wrap a request or control progress directly. Overlapping operations keep the bar visible until the last one settles.</p><Link className="text-link" href="/docs/api#methods">Read the core API</Link></article>
        <article><h2>Customize the loader</h2><p>Set the color, height, and easing. The default stylesheet respects reduced-motion preferences.</p><Link className="text-link" href="/demo">Open the playground</Link></article>
      </section>
    </>
  );
}
