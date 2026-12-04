import { guideNames, guides } from './content';
import { DocsMenu, DocsOutline } from './menu';

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const entries = [
    { title: 'Get started', href: '/docs' },
    ...guideNames.map((slug) => ({ title: guides[slug].title, href: `/docs/${slug}` })),
    { title: 'API reference', href: '/docs/api' },
  ];
  return (
    <div className="shell docs-grid">
      <DocsMenu entries={entries} />
      <article className="docs-content">{children}</article>
      <DocsOutline />
    </div>
  );
}
