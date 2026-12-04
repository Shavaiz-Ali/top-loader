import type { Metadata } from 'next';

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const configuredUrl = process.env.SITE_URL || (productionHost && `https://${productionHost}`);
const productionOrigin = configuredUrl ? new URL(configuredUrl).origin : undefined;

export const siteUrl = productionOrigin ? new URL(productionOrigin) : undefined;
export const isPreview = Boolean(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production');

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const isHome = path === '/';
  const url = siteUrl && new URL(path, siteUrl);

  return {
    title: isHome ? { absolute: title } : title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title: isHome ? title : `${title} · Top Loader`,
      description,
      siteName: 'Top Loader',
      type: 'website',
      url,
    },
  };
}
