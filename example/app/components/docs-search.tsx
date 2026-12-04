'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { DocsIcon } from './docs-icon';

type SearchEntry = { title: string; href: string; context: string; terms: string };

export function DocsSearch({ entries }: { entries: SearchEntry[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = words.length ? entries.filter(({ title, context, terms }) => {
    const searchable = `${title} ${context} ${terms}`.toLowerCase();
    return words.every((word) => searchable.includes(word));
  }) : entries.filter(({ context }) => !context);
  const visible = matches.slice(0, 12);

  const open = useCallback(() => {
    if (!dialog.current || dialog.current.open) return;
    setQuery('');
    dialog.current.showModal();
    input.current?.focus();
  }, []);

  useEffect(() => {
    function shortcut(event: globalThis.KeyboardEvent) {
      const target = event.target;
      const editing = target instanceof HTMLElement && (target.matches('input, textarea, select') || target.isContentEditable);
      if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') || (event.key === '/' && !editing)) {
        event.preventDefault();
        open();
      }
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, [open]);

  function navigateResults(event: KeyboardEvent<HTMLDialogElement>) {
    const links = Array.from(results.current?.querySelectorAll('a') ?? []);
    if (event.key === 'Enter' && event.target === input.current && links.length) {
      event.preventDefault();
      links[0].click();
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const current = links.findIndex((link) => link === event.target);
    if (event.target !== input.current && current < 0) return;
    event.preventDefault();
    if (event.key === 'ArrowDown') links[Math.min(current + 1, links.length - 1)]?.focus();
    else if (current > 0) links[current - 1].focus();
    else input.current?.focus();
  }

  return (
    <>
      <button ref={trigger} className="search-trigger" type="button" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K /" onClick={open}>
        <DocsIcon name="search" /><span>Search docs…</span><kbd aria-hidden="true">/</kbd>
      </button>
      <dialog className="search-dialog" aria-label="Search documentation" ref={dialog} onKeyDown={navigateResults} onClose={() => trigger.current?.focus({ preventScroll: true })} onClick={(event) => {
        if (event.currentTarget === event.target) dialog.current?.close();
      }}>
        <div className="search-panel">
          <div className="search-field">
            <DocsIcon name="search" />
            <input ref={input} type="search" aria-label="Search documentation" placeholder="Search documentation…" value={query} onChange={(event) => setQuery(event.target.value)} />
            <button type="button" className="search-close" onClick={() => dialog.current?.close()} aria-label="Close search">Esc</button>
          </div>
          <p className="visually-hidden" role="status" aria-live="polite">{visible.length} results{matches.length > visible.length ? ` out of ${matches.length}` : ''}</p>
          {visible.length ? (
            <ul className="search-results" ref={results}>
              {visible.map(({ href, title, context }) => (
                <li key={href}>
                  <Link href={href} prefetch={false} onClick={() => dialog.current?.close()}>
                    <span>{title}</span>{context && <small>{context}</small>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="search-empty">No results for “{query.trim()}”.</p>}
        </div>
      </dialog>
    </>
  );
}
