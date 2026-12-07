import JsonLd from '../../../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../../../_data/seo';

const PAGE = {
  key: 'refund',
  title: 'Refund & Cancellation Policy | Dream Asia World',
  description:
    'Refunds, cancellations and visit-date changes for Dream Asia World park tickets and bookings, and how to request them.',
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
