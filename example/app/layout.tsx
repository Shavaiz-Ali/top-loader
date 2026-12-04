import type { Metadata } from 'next';
import Link from 'next/link';
import '@fontsource-variable/inter';
import TopLoader, { LoaderProvider } from '@shavaizali/routebar/next';
import '@shavaizali/routebar/styles.css';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Routebar — Top loading progress for JavaScript', template: '%s · Routebar' },
  description: 'A framework-independent top loading bar with React, Next.js, Vue Router, and Angular Router integrations.',
};

const repository = 'https://github.com/Shavaiz-Ali/next-top-loader';

function Brand() {
  return <><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>Routebar</>;
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <LoaderProvider>
          <TopLoader color="#2251e2" height={3} shadow={false} />
          <a className="skip-link" href="#main">Skip to content</a>
          <header className="site-header">
            <div className="shell header-inner">
              <Link className="brand" href="/" aria-label="Routebar home"><Brand /></Link>
              <nav className="primary-nav" aria-label="Main navigation">
                <Link href="/docs">Docs</Link>
                <Link href="/demo">Playground</Link>
                <a className="repo-link" href={repository}>GitHub</a>
              </nav>
            </div>
          </header>
          <main id="main">{children}</main>
          <footer className="site-footer">
            <div className="shell footer-inner">
              <Link className="brand" href="/"><Brand /></Link>
              <nav aria-label="Footer navigation">
                <Link href="/about">About</Link>
                <Link href="/contact">Support</Link>
                <a href={repository}>Source</a>
              </nav>
            </div>
          </footer>
        </LoaderProvider>
      </body>
    </html>
  );
}
