import JsonLd from '../../../_ui/JsonLd';
import { pageMetadata, pageSchema } from '../../../_data/seo';

const PAGE = {
  key: 'booking',
  title: 'Cashless & FUN CARD Terms | Dream Asia World',
  description:
    "Terms for Dream Asia World's cashless system: the FUN CARD and wristbands, purchases and top-ups, entry, refunds and lost cards.",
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
