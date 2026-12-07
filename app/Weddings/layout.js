import JsonLd from '../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../_data/seo';

const PAGE = {
  key: 'weddings',
  title: 'Destination Wedding Venue in Nagpur | Dream Asia World',
  description:
    'Wedding lawns, banquet hall and poolside venues at Dream Asia World, Nagpur, with on-site accommodation for your guests. Capacities, packages and enquiries.',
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
