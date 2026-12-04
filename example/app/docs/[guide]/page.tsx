import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Code } from '../../components/code';
import { guideNames, guides, type Guide, type GuideContent } from '../content';
import { guideEntry } from '../navigation';
import { DocsArticle } from '../shell';
import { pageMetadata } from '../../seo';

type Props = { params: Promise<{ guide: string }> };
export const dynamicParams = false;

function findGuide(slug: string): GuideContent | undefined {
  return guideNames.includes(slug as Guide) ? guides[slug as Guide] : undefined;
}

export function generateStaticParams() {
  return guideNames.map((guide) => ({ guide }));
}

export async function generateMetadata({ params }: Props) {
  const { guide: slug } = await params;
  const guide = findGuide(slug);
  if (!guide) return { title: 'Guide not found' };
  return pageMetadata(`/docs/${slug}`, `${guide.title} Loading Progress Bar`, guide.intro);
}

export default async function GuidePage({ params }: Props) {
  const slug = (await params).guide;
  const guide = findGuide(slug);
  if (!guide) notFound();

  return (
    <DocsArticle entry={guideEntry(slug as Guide)} category="Framework guides">
      <p className="lede">{guide.intro}</p>
      <ol className="docs-checklist" aria-label="Setup overview">
        <li><Link href="/docs#install">Install the package</Link></li>
        <li><a href="#setup">Connect it to your app</a></li>
        <li><Link href="/docs/styling">Style the indicator</Link></li>
      </ol>
      <h2 id="setup">Setup</h2>
      <Code name={guide.file} code={guide.code} />
      <h2 id="behavior">Behavior and lifecycle</h2>
      <ul>{guide.notes.map((note) => <li key={note}>{note}</li>)}</ul>
      {guide.extra && (
        <><h2 id="router-example">{guide.extra.title}</h2><Code name={guide.extra.file} code={guide.extra.code} /></>
      )}
    </DocsArticle>
  );
}
