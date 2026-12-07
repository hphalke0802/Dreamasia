import JsonLd from '../../../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../../../_data/seo';

const PAGE = {
  key: 'about',
  title: 'About Dream Asia World | Leisure Destination in Nagpur',
  description:
    'Dream Asia World, Tarabodi, Nagpur: a water park, adventure park and amusement park with resort stays and wedding venues, all on one estate.',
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
