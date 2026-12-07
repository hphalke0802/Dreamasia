import JsonLd from '../../../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../../../_data/seo';

const PAGE = {
  key: 'contact',
  title: 'Contact Dream Asia World | Nagpur, Maharashtra',
  description:
    'Contact Dream Asia World, Nagpur. Enquiries for park tickets, resort bookings, weddings and events, school and college visits, and corporate group outings.',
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
