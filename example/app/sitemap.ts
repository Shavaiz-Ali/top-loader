import type { MetadataRoute } from 'next';
import { entries, playground } from './docs/navigation';
import { isPreview, siteUrl } from './seo';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl || isPreview) return [];

  const paths = [...entries.map(({ href }) => href), playground.href, '/about', '/contact'];
  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
