import JsonLd from '../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../_data/seo';

const PAGE = {
  key: 'stays',
  title: 'Resort of Asia | Resort Stay Near Nagpur | Dream Asia World',
  description:
    'Stay at Resort of Asia inside Dream Asia World, Nagpur. Bali villas, Wavy Stay and Palace Courtyard rooms, minutes from the park gates. Room details and booking.',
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
