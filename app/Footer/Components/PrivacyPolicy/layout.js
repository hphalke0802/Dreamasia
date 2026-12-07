import JsonLd from '../../../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../../../_data/seo';

const PAGE = {
  key: 'privacy',
  title: 'Privacy Policy | Dream Asia World',
  description:
    'How Dream Asia World collects, uses and protects the personal information you share when you book tickets, stays or events or contact us.',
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
