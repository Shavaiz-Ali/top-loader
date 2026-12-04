import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Code } from '../../components/code';
import { guideNames, guides, type Guide, type GuideContent } from '../content';

type Props = { params: Promise<{ guide: string }> };
export const dynamicParams = false;

function findGuide(slug: string): GuideContent | undefined {
  return guideNames.includes(slug as Guide) ? guides[slug as Guide] : undefined;
}

export function generateStaticParams() {
  return guideNames.map((guide) => ({ guide }));
}

export async function generateMetadata({ params }: Props) {
  return { title: findGuide((await params).guide)?.title ?? 'Guide not found' };
}

export default async function GuidePage({ params }: Props) {
  const guide = findGuide((await params).guide);
  if (!guide) notFound();

  return (
    <>
      <p className="eyebrow">Framework guide</p>
      <h1>{guide.title}</h1>
      <p className="lede">{guide.intro}</p>
      <p>Start by <Link className="text-link" href="/docs#install">installing Routebar</Link>.</p>
      <h2 id="setup">Setup</h2>
      <Code name={guide.file} code={guide.code} />
      <h2 id="behavior">Behavior and lifecycle</h2>
      <ul>{guide.notes.map((note) => <li key={note}>{note}</li>)}</ul>
      {guide.extra && (
        <><h2>{guide.extra.title}</h2><Code name={guide.extra.file} code={guide.extra.code} /></>
      )}
      <Link className="text-link" href="/docs/api">View API reference</Link>
    </>
  );
}
