import JsonLd from '../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../_data/seo';

const PAGE = {
  key: 'water',
  title: 'Water Park in Nagpur | Wave Pool & Slides | Dream Asia World',
  description:
    'Water park at Dream Asia World, Nagpur: wave pool, two slide towers, lazy river and a pirate-ship splash pool. Open 10:00 AM to 3:00 PM.',
};

export const metadata = pageMetadata(PAGE);

/** Page metadata plus its JSON-LD graph (WebPage, breadcrumb, subject). */
export default function Layout({ children }) {
  return (
    <>
      <JsonLd data={pageSchema(PAGE)} />
      {children}
    </>
  );
}
