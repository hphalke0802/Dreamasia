import JsonLd from '../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../_data/seo';

const PAGE = {
  key: 'lost',
  title: 'Report a Lost Item | Dream Asia World, Nagpur',
  description:
    'Lost something during your visit to Dream Asia World? Report the item with your visit details and our support team will contact you if it is found.',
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
