import type { MetadataRoute } from 'next';
import { isPreview, siteUrl } from './seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: siteUrl && !isPreview ? new URL('/sitemap.xml', siteUrl).href : undefined,
  };
}
