import JsonLd from '../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../_data/seo';

const PAGE = {
  key: 'offers',
  title: 'Offers & Packages | Dream Asia World, Nagpur',
  description:
    'Offers at Dream Asia World, Nagpur, plus regular ticket prices: ₹799 child, ₹999 adult, ₹799 senior, free below 3.3 ft. Group packages on request.',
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
