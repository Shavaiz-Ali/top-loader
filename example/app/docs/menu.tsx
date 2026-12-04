'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function DocsMenu({ entries }: { entries: { title: string; href: string }[] }) {
  const path = usePathname();
  return (
    <nav className="docs-menu" aria-label="Documentation">
      <h2>Documentation</h2>
      {entries.map(({ title, href }) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{title}</Link>)}
    </nav>
  );
}

const sections = {
  start: [['Install', 'install'], ['Track an operation', 'quick-start'], ['Framework guides', 'frameworks'], ['Migration', 'migration']],
  api: [['Core methods', 'methods'], ['Options', 'options'], ['React and Next.js', 'react'], ['Cleanup', 'cleanup']],
  guide: [['Setup', 'setup'], ['Behavior and lifecycle', 'behavior']],
};

export function DocsOutline() {
  const path = usePathname();
  const links = path === '/docs' ? sections.start : path === '/docs/api' ? sections.api : sections.guide;
  return (
    <nav className="docs-outline" aria-label="On this page">
      <h2>On this page</h2>
      {links.map(([title, id]) => <a key={id} href={`#${id}`}>{title}</a>)}
    </nav>
  );
}
