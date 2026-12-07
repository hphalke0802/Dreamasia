import JsonLd from '../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../_data/seo';

const PAGE = {
  key: 'amusement',
  title: 'Amusement Park in Nagpur | Themed Rides | Dream Asia World',
  description:
    'Themed rides and family attractions at Dream Asia World, Nagpur. Amusement Park open 4:30 PM to 6:00 PM. Ride information, height guidance and ticket booking.',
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
