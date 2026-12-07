import JsonLd from '../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../_data/seo';

const PAGE = {
  key: 'corporates',
  title: 'Corporate Outings & Group Bookings in Nagpur | Dream Asia World',
  description:
    'Corporate offsites, college trips, school picnics and large group bookings at Dream Asia World, Nagpur. Activities, conference space, catering and group rates.',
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
