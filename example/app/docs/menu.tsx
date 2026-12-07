'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { DocsIcon } from '../components/docs-icon';
import type { Section } from './navigation';

type Entry = { title: string; href: string };
type Group = { title: string; entries: Entry[] };

export function DocsNavigation({ groups }: { groups: Group[] }) {
  const path = usePathname();
  const disclosure = useRef<HTMLDetailsElement>(null);
  const current = groups.flatMap(({ entries }) => entries).find(({ href }) => href === path);

  function links() {
    return groups.map(({ title, entries }) => (
      <section key={title}>
        <h2>{title}</h2>
        <ul>
          {entries.map(({ title: label, href }) => (
            <li key={href}>
              <Link href={href} prefetch={false} aria-current={path === href ? 'page' : undefined} onClick={() => { disclosure.current?.removeAttribute('open'); }}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ));
  }

  return (
    <aside className="docs-sidebar">
      <nav className="docs-menu docs-menu-desktop" aria-label="Documentation">{links()}</nav>
      <details className="docs-menu-mobile" ref={disclosure}>
        <summary>Browse documentation <span>{current?.title}</span></summary>
        <nav className="docs-menu" aria-label="Documentation">{links()}</nav>
      </details>
    </aside>
  );
}

export function DocsOutline({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState('top');
  const disclosure = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id)).filter((target) => target !== null);
    let frame = 0;

    function update() {
      const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const atEnd = window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
      const target = atEnd
        ? targets.find((section) => window.location.hash === `#${section.id}` && section.getBoundingClientRect().top >= offset - 1) ?? targets.at(-1)
        : targets.findLast((section) => section.getBoundingClientRect().top <= offset + 20);
      setActive(target?.id ?? 'top');
    }

    function scheduleUpdate() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('hashchange', scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', scheduleUpdate);
    };
  }, [sections]);

  function links() {
    return (
      <nav aria-label="On this page">
        <ul>{sections.map(({ id, title }) => (
          <li key={id}><a href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => {
            disclosure.current?.removeAttribute('open');
            setActive(id);
          }}>{title}</a></li>
        ))}</ul>
      </nav>
    );
  }

  return (
    <aside className="docs-outline">
      <div className="outline-desktop">
        <div className="outline-label"><DocsIcon name="outline" />On this page</div>
        {links()}
      </div>
      <details ref={disclosure} className="outline-mobile">
        <summary><DocsIcon name="outline" />On this page</summary>
        {links()}
      </details>
    </aside>
  );
}

export function DocsPager({ entries }: { entries: Entry[] }) {
  const path = usePathname();
  const index = entries.findIndex(({ href }) => href === path);
  if (index < 0) return null;
  const previous = entries[index - 1];
  const next = entries[index + 1];

  return (
    <nav className="docs-pager" aria-label="Continue reading">
      {previous && <Link href={previous.href} prefetch={false}><DocsIcon name="previous" /><span className="visually-hidden">Previous </span>{previous.title}</Link>}
      {next && <Link href={next.href} prefetch={false} className="docs-pager-next"><span className="visually-hidden">Next </span>{next.title}<DocsIcon name="next" /></Link>}
    </nav>
  );
}
