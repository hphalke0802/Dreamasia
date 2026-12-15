/**
 * Per-page metadata and structured data.
 *
 * Every page gets: its own title and description, a canonical URL, an Open
 * Graph / Twitter card with its own 1200x630 image (scripts/build-og.js), and
 * one JSON-LD @graph that links into the site-wide entities by @id:
 *
 *   #organization  the park itself (AmusementPark), with address, geo, hours,
 *                  phone lines and socials — rendered once in app/layout.js
 *   #website       the WebSite, publisher = #organization
 *   <url>#webpage  this page, isPartOf #website, with its breadcrumb and image
 *   <url>#...      the page's own subject: an attraction, the resort, the
 *                  wedding venue, the group-outing service
 *
 * Search engines use the graph for rich results; AI engines (the GEO/AEO goal
 * in the SEO proposal) use it to answer "where / when / how much / who to
 * call" with the park's own facts. All facts come from park.js and
 * pages.json, so they cannot drift from what the pages say.
 *
 * The page components are client components ('use client'), which cannot
 * export `metadata`. Each route therefore has a small server layout.js that
 * exports pageMetadata() and renders pageSchema().
 */

import { SITE_URL, NAP, PARK_HOURS, ATTRACTION_HOURS, TICKET_PRICES, BOOKING_URL, MAIN_PHONE, EVENTS_PHONE, SOCIALS } from './park';
import pagesData from './pages.json';

const { pages } = pagesData;

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const LOGO = `${SITE_URL}/Assets/dreamasia-logo.png`;

export const PAGES = Object.fromEntries(pages.map((p) => [p.key, p]));

/** The home page's title and description (also the site-wide metadata fallback). */
export const HOME_PAGE = {
  key: 'home',
  title: 'Dream Asia World | Water Park, Theme Park & Resort in Nagpur',
  description:
    'Dream Asia World, Nagpur: water park, adventure park, amusement park, resort stays and destination weddings on one estate. Open 10:00 AM to 6:00 PM.',
};

/** Canonical URL of a route (the static export serves folders, so a trailing slash). */
export const pageUrl = (path) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}/`);
const ogImage = (key) => `${SITE_URL}/Assets/og/${key}.jpg`;
const photo = (slug) => `${SITE_URL}/Assets/media/${slug}.webp`;

/** A page's metadata: title, description, canonical, Open Graph and Twitter card. */
export function pageMetadata({ key, title, description }) {
  const page = PAGES[key];
  const url = pageUrl(page.path);
  const image = {
    url: ogImage(key),
    width: 1200,
    height: 630,
    type: 'image/jpeg',
    alt: `${page.card} — ${page.cardSub}. Dream Asia World, Nagpur.`,
  };

  return {
    title,
    description,
    // llms.txt is linked from every page: agents follow links, they rarely guess paths.
    alternates: { canonical: url, types: { 'text/plain': [{ url: `${SITE_URL}/llms.txt`, title: 'Dream Asia World facts for AI assistants' }] } },
    openGraph: {
      title,
      description,
      url,
      siteName: NAP.brandName,
      locale: 'en_IN',
      type: 'website',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}

const address = () => ({
  '@type': 'PostalAddress',
  streetAddress: NAP.streetAddress,
  addressLocality: NAP.locality,
  addressRegion: NAP.region,
  postalCode: NAP.postalCode,
  addressCountry: NAP.country,
});

const geo = () => ({ '@type': 'GeoCoordinates', latitude: NAP.geo.latitude, longitude: NAP.geo.longitude });

const hours = (opens, closes) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: PARK_HOURS.days, opens, closes });

/** The park as an entity: the node every page links to. */
export function organizationNode() {
  return {
    '@type': 'AmusementPark',
    '@id': ORG_ID,
    name: NAP.brandName,
    alternateName: ['Dreamasia', 'Dream Asia', 'Dreamasia World'],
    legalName: NAP.legalName,
    slogan: 'Every corner, a new Asia',
    description:
      'Dream Asia World is a leisure destination at Tarabodi, Nagpur, Maharashtra, combining a water park, an adventure park and an amusement park with resort stays and destination wedding venues on one estate.',
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: LOGO, width: 1077, height: 485 },
    image: [photo('entrance-hero'), photo('aerial-park'), photo('water-hero'), photo('amuse-hero')],
    address: address(),
    geo: geo(),
    hasMap: NAP.mapUrl,
    telephone: NAP.phone,
    email: NAP.email,
    priceRange: '₹799–₹999',
    currenciesAccepted: 'INR',
    makesOffer: Object.values(TICKET_PRICES).map((t) => ({
      '@type': 'Offer',
      name: `${t.name} park ticket (${t.who})`,
      price: t.price,
      priceCurrency: 'INR',
      url: BOOKING_URL,
    })),
    areaServed: { '@type': 'City', name: 'Nagpur' },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: MAIN_PHONE.display,
        email: NAP.email,
        areaServed: 'IN',
      },
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        name: 'Weddings, corporate and group bookings',
        telephone: EVENTS_PHONE.display,
        areaServed: 'IN',
      },
    ],
    openingHoursSpecification: [hours(PARK_HOURS.schema.opens, PARK_HOURS.schema.closes)],
    sameAs: SOCIALS.map((s) => s.href),
    containsPlace: [
      { '@id': `${pageUrl(PAGES.water.path)}#attraction` },
      { '@id': `${pageUrl(PAGES.adventure.path)}#attraction` },
      { '@id': `${pageUrl(PAGES.amusement.path)}#attraction` },
      { '@id': `${pageUrl(PAGES.stays.path)}#resort` },
      { '@id': `${pageUrl(PAGES.weddings.path)}#venue` },
    ],
  };
}

export function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: `${SITE_URL}/`,
    name: NAP.brandName,
    alternateName: 'Dreamasia',
    inLanguage: 'en-IN',
    publisher: { '@id': ORG_ID },
  };
}

/** Site-wide graph, rendered once in the root layout. */
export function siteSchema() {
  return { '@context': 'https://schema.org', '@graph': [organizationNode(), websiteNode()] };
}

/** Home > Page breadcrumb trail. */
function breadcrumbNode(page) {
  const url = pageUrl(page.path);
  const trail = page.key === 'home' ? [PAGES.home] : [PAGES.home, page];
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: trail.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, item: pageUrl(p.path) })),
  };
}

/** The page's own subject, linked to the park. */
function subjectNodes(page, description) {
  const url = pageUrl(page.path);
  const main = photo(page.photo);
  const attraction = (h, extra = {}) => ({
    '@type': 'TouristAttraction',
    '@id': `${url}#attraction`,
    name: `${page.name} at ${NAP.brandName}`,
    description,
    url,
    image: main,
    address: address(),
    geo: geo(),
    containedInPlace: { '@id': ORG_ID },
    openingHoursSpecification: hours(h.schema.opens, h.schema.closes),
    isAccessibleForFree: false,
    publicAccess: true,
    ...extra,
  });

  switch (page.key) {
    case 'water':
      return [attraction(ATTRACTION_HOURS.waterPark, { touristType: ['Families', 'Groups'] })];
    case 'adventure':
      return [attraction(ATTRACTION_HOURS.adventurePark, { touristType: ['Adventure seekers', 'Groups'] })];
    case 'amusement':
      return [attraction(ATTRACTION_HOURS.amusementPark, { touristType: ['Families', 'Children'] })];
    case 'stays': {
      // Room counts from the client's Wedding Brochure.
      const property = (name, rooms, extra) => ({
        '@type': 'LodgingBusiness',
        name: `${name}, ${NAP.brandName}`,
        numberOfRooms: rooms,
        address: address(),
        telephone: MAIN_PHONE.display,
        containedInPlace: { '@id': `${url}#resort` },
        ...extra,
      });
      return [
        {
          '@type': 'Resort',
          '@id': `${url}#resort`,
          name: `Resort of Asia, ${NAP.brandName}`,
          description,
          url,
          image: [main, photo('wavy-room-3'), photo('palace-front')],
          address: address(),
          geo: geo(),
          telephone: MAIN_PHONE.display,
          containedInPlace: { '@id': ORG_ID },
          amenityFeature: ['Swimming pool', 'Air-conditioned rooms', 'Lawns', 'Multi-cuisine restaurant'].map((name) => ({
            '@type': 'LocationFeatureSpecification',
            name,
            value: true,
          })),
          containsPlace: [
            property('Bali villas', 5, { description: 'Five thatched Bali-style villas with verandahs, lawns and a swimming pool.' }),
            property('Wavy Stay', 21, { description: 'Twenty-one modern air-conditioned rooms at the park entrance.' }),
            property('Palace Courtyard', 16, { description: 'Sixteen rooms and two dormitories around a heritage-style courtyard beside the palace lawn.' }),
          ],
        },
      ];
    }
    case 'weddings':
      return [
        {
          '@type': 'EventVenue',
          '@id': `${url}#venue`,
          name: `Destination weddings at ${NAP.brandName}`,
          description,
          url,
          image: [main, photo('palace-hero'), photo('bali-row')],
          address: address(),
          geo: geo(),
          telephone: EVENTS_PHONE.display,
          containedInPlace: { '@id': ORG_ID },
          containsPlace: ['Palace Courtyard', 'Resort of Asia', 'Wavy Stay'].map((name) => ({ '@type': 'Place', name: `${name}, ${NAP.brandName}` })),
        },
      ];
    case 'corporates':
      return [
        {
          '@type': 'Service',
          '@id': `${url}#service`,
          name: 'Corporate outings, school trips and group bookings',
          serviceType: 'Group outing and event venue',
          description,
          url,
          image: main,
          provider: { '@id': ORG_ID },
          areaServed: { '@type': 'City', name: 'Nagpur' },
          availableChannel: {
            '@type': 'ServiceChannel',
            servicePhone: { '@type': 'ContactPoint', telephone: EVENTS_PHONE.display, contactType: 'sales' },
            serviceUrl: `${url}#enquire`,
          },
        },
      ];
    default:
      return [];
  }
}

const PAGE_TYPE = { about: 'AboutPage', contact: 'ContactPage' };

/**
 * The page's JSON-LD graph: WebPage + breadcrumb + its subject. On the home
 * page it also lists every page as site navigation.
 */
export function pageSchema({ key, title, description }) {
  const page = PAGES[key];
  const url = pageUrl(page.path);
  const subjects = subjectNodes(page, description);
  const webPage = {
    '@type': PAGE_TYPE[key] || 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': SITE_ID },
    about: subjects[0] ? { '@id': subjects[0]['@id'] } : { '@id': ORG_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: ogImage(key), width: 1200, height: 630 },
    breadcrumb: { '@id': `${url}#breadcrumb` },
  };
  if (key === 'contact' || key === 'about') webPage.mainEntity = { '@id': ORG_ID };

  const graph = [webPage, breadcrumbNode(page), ...subjects];

  if (key === 'home') {
    graph.push({
      '@type': 'ItemList',
      '@id': `${url}#site-navigation`,
      name: `${NAP.brandName} pages`,
      itemListElement: pages
        .filter((p) => p.key !== 'home')
        .map((p, i) => ({ '@type': 'SiteNavigationElement', position: i + 1, name: p.name, url: pageUrl(p.path) })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/**
 * FAQPage schema from a page's existing question list.
 *
 * The audit called missing FAQ schema "the single biggest AEO gap" — AI engines
 * pull from structured Q&A. The park, Stays, Weddings and Corporates pages
 * carry real FAQ content; this exposes it in a form engines can extract.
 */
export function faqSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}
