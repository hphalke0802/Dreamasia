import pagesData from './_data/pages.json';
import { pageUrl } from './_data/seo';

// Required by output: 'export' — emit this at build time, not per request.
export const dynamic = 'force-static';

/**
 * sitemap.xml, from the same page list as the metadata and breadcrumbs. URLs
 * match each canonical exactly. lastmod is the page's real content date, not
 * the build date: Google ignores a sitemap whose dates change on every build.
 */
export default function sitemap() {
  return pagesData.pages.map((page) => ({
    url: pageUrl(page.path),
    lastModified: page.updated,
    images: [`${pageUrl('/')}Assets/og/${page.key}.jpg`],
  }));
}
