import { DocsNavigation, DocsOutline, DocsPager } from './menu';
import { entries, groups, type DocEntry } from './navigation';

function links({ title, href }: DocEntry) {
  return { title, href };
}

const menu = groups.map(({ title, entries }) => ({ title, entries: entries.map(links) }));
const pages = entries.map(links);

export function DocsShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell docs-grid">
      <DocsNavigation groups={menu} />
      {children}
    </div>
  );
}

export function DocsArticle({ entry, category, heading = entry.title, children }: {
  entry: DocEntry; category: string; heading?: string; children: React.ReactNode;
}) {
  return (
    <>
      <DocsOutline sections={[{ id: 'top', title: entry.title }, ...entry.sections]} />
      <article className="docs-content" aria-labelledby="top">
        <p className="eyebrow">{category}</p>
        <h1 id="top">{heading}</h1>
        {children}
        <DocsPager entries={pages} />
      </article>
    </>
  );
}
