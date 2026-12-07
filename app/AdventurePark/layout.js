import JsonLd from '../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../_data/seo';

const PAGE = {
  key: 'adventure',
  title: 'Adventure Park in Nagpur | Zip Line & Archery | Dream Asia World',
  description:
    'Zip line, commando net, archery and bungee ejection at Dream Asia World, Nagpur. Adventure Park open 3:00 PM to 5:30 PM. Safety guidance and ticket booking.',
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
