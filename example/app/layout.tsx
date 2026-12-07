import type { Metadata } from 'next';
import Link from 'next/link';
import '@fontsource-variable/inter';
import TopLoader, { LoaderProvider } from '@shavaizali/top-loader/next';
import '@shavaizali/top-loader/styles.css';
import { DocsSearch } from './components/docs-search';
import { ProjectIcon } from './components/project-icon';
import { ThemeToggle } from './components/theme';
import { searchEntries } from './docs/navigation';
import { repositoryUrl } from './project';
import { isPreview, siteUrl } from './seo';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Top Loader', template: '%s · Top Loader' },
  metadataBase: siteUrl,
  robots: isPreview ? { index: false, follow: true } : undefined,
};

const restoreTheme = `try {
  const theme = localStorage.getItem('loadline-theme');
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch {}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: restoreTheme }} /></head>
      <body>
        <LoaderProvider>
          <TopLoader color="var(--accent)" height={3} shadow={false} />
          <a className="skip-link" href="#main">Skip to content</a>
          <header className="site-header">
            <div className="shell header-inner">
              <Link className="brand" href="/" aria-label="Top Loader home"><span className="brand-mark" aria-hidden="true" />Top Loader</Link>
              <DocsSearch entries={searchEntries} />
              <nav className="primary-nav" aria-label="Main navigation">
                <Link href="/docs">Docs</Link>
                <Link href="/demo">Playground</Link>
                <a className="header-github" href={repositoryUrl} aria-label="GitHub repository">
                  <ProjectIcon name="github" size={20} />
                </a>
                <ThemeToggle />
              </nav>
            </div>
          </header>
          <main id="main">{children}</main>
          <footer className="site-footer">
            <div className="shell footer-grid">
              <div className="footer-inner">
                <span>Top Loader · MIT license</span>
                <nav aria-label="Footer navigation">
                  <Link href="/about">About</Link>
                  <Link href="/contact">Support</Link>
                  <a href={repositoryUrl}>GitHub</a>
                </nav>
              </div>
            </div>
          </footer>
        </LoaderProvider>
      </body>
    </html>
  );
}
