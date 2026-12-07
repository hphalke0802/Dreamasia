import JsonLd from '../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../_data/seo';

const PAGE = {
  key: 'offers',
  title: 'Offers & Packages | Dream Asia World, Nagpur',
  description:
    'Current offers and packages for the water park, adventure park, amusement park and resort stays at Dream Asia World, Nagpur.',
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
