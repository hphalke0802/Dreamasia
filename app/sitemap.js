import pagesData from './_data/pages.json';
import { pageUrl } from './_data/seo';

// Required by output: 'export' — emit this at build time, not per request.
export const dynamic = 'force-static';

/**
 * Generated to sitemap.xml at build time from app/_data/pages.json, the same
 * list the metadata and breadcrumbs use. URLs carry the trailing slash so they
 * match each page's canonical exactly. Priorities reflect commercial intent:
 * the parks, stays and weddings above the policy pages.
 */
const { pages } = pagesData;

export default function sitemap() {
  const now = new Date();
  return pages.map((page) => ({
    url: pageUrl(page.path),
    lastModified: now,
    changeFrequency: page.freq,
    priority: page.priority,
    images: [`${pageUrl('/')}Assets/og/${page.key}.jpg`],
  }));
}
