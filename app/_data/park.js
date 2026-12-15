/**
 * Single source of truth for park facts.
 *
 * The website brief asks that timings, facilities and contact details be
 * identical across the homepage, the individual pages, booking sections and the
 * visitor guide. Keeping them in one module is how that stays true — change a
 * timing here and every page and the structured data follow.
 *
 * Values marked NEEDS CONFIRMATION are not yet verified against company
 * records. Do not publish them as fact until operations confirms.
 */

/** Overall gate hours, per the website brief. */
export const PARK_HOURS = {
  label: 'Open every day',
  /** Open all week, Tuesdays included (confirmed by the client, Dec 2026). */
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  opens: '10:00 AM',
  closes: '6:00 PM',
  /** ISO times for structured data. */
  schema: { opens: '10:00', closes: '18:00' },
};

/**
 * Attraction-level timings, per the website brief.
 * These are deliberately staggered — the attractions run in sequence, not in
 * parallel, which is why the brief insists the overall hours and the
 * attraction hours are shown as distinct things.
 */
export const ATTRACTION_HOURS = {
  waterPark: { name: 'Water Park', opens: '10:00 AM', closes: '3:00 PM', schema: { opens: '10:00', closes: '15:00' } },
  adventurePark: { name: 'Adventure Park', opens: '3:00 PM', closes: '5:30 PM', schema: { opens: '15:00', closes: '17:30' } },
  amusementPark: { name: 'Amusement Park', opens: '4:30 PM', closes: '6:00 PM', schema: { opens: '16:30', closes: '18:00' } },
};

/** Ordered list for the homepage / visitor-information blocks. */
export const ATTRACTION_HOURS_LIST = [
  ATTRACTION_HOURS.waterPark,
  ATTRACTION_HOURS.adventurePark,
  ATTRACTION_HOURS.amusementPark,
];

/** Park ticket prices in rupees: ticket cards, FAQ, schema, llms.txt and pricing.txt all read these. */
export const TICKET_PRICES = {
  child: { name: 'Kool Kid', who: 'Child', price: 799 },
  adult: { name: 'Awesome Adult', who: 'Adult', price: 999 },
  senior: { name: 'Super Senior', who: 'Senior citizen', price: 799 },
};
export const FREE_ENTRY = 'Free entry below 3.3 feet in height';

/**
 * Booking enquiry lines. Weddings and Corporates take enquiries on the events
 * desk (client instruction, Dec 2026); every other page uses the main number.
 * `whatsapp` is the number in wa.me form: country code, no plus or spaces.
 */
export const EVENTS_PHONE = { display: '+91 95527 86666', href: '+919552786666', whatsapp: '919552786666' };
export const MAIN_PHONE = { display: '+91 99234 34333', href: '+919923434333', whatsapp: '919923434333' };

/**
 * Web3Forms access key for emailing enquiry forms to the park's inbox. Empty
 * means email delivery is off and forms send by WhatsApp only. Create a free
 * key at web3forms.com with the inbox that should receive enquiries and paste
 * it here — it is a public key, safe to ship in the page.
 */
export const WEB3FORMS_KEY = '';

/**
 * Google Apps Script web app that writes every enquiry into the "Dreamasia
 * website enquiries" Google Sheet, one tab per page (script:
 * scripts/enquiries-sheet.gs). Empty means enquiries are not recorded.
 * Paste the deployment URL that ends in /exec.
 */
export const ENQUIRY_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxAeoOa4KYsNNWy-waiuc9lxbatQkpLFqbg15GXYZQbrqdQDli-d9T6r9kajQofLz9wow/exec';

/**
 * Name, address and phone. NAP consistency across the site, Google Business
 * Profile and directories is a Month 1 deliverable in the SEO proposal, so this
 * is the one place the site states it.
 */
export const NAP = {
  legalName: 'Sacchidanand Rainbow Kingdom Pvt. Ltd.',
  brandName: 'Dream Asia World',
  phone: '+91 99234 34333',
  phoneHref: '+919923434333',
  email: 'support@dreamasiaworld.com',

  /**
   * Address exactly as the Google Business Profile lists it.
   *
   * "6PV6+F48" is a Google Plus Code, not a street line — Google issues these
   * where no formal street address exists, which fits a rural site. It is kept
   * verbatim because NAP consistency means the site, the profile and the
   * directories must read identically; rewriting it into something tidier
   * would break the match that local search checks for.
   *
   * PIN 441302 is Katol, which agrees with the map pin below.
   */
  plusCode: '6PV6+F48',
  streetAddress: '6PV6+F48',
  locality: 'Tarabodi',
  region: 'Maharashtra',
  postalCode: '441302',
  country: 'IN',

  /** Single formatted line, so every surface prints the address identically. */
  addressLine: '6PV6+F48, Tarabodi, Maharashtra 441302',

  /** District, for copy. The brand markets itself as Nagpur. */
  district: 'Nagpur',

  /**
   * Verified map pin, read from the Contact page's existing Google Maps embed
   * (place 0x3bd4f7620de2f297:0x3baef880e5c893e1). Exact, and the thing local
   * search actually uses to place the business.
   */
  geo: { latitude: 21.2436178, longitude: 78.7094154 },
  mapUrl: 'https://maps.google.com/?cid=4300647926680032225',

  /**
   * Get Directions — opens turn-by-turn navigation to the pin.
   * Coordinates only: they are verified from the listing, whereas a
   * destination_place_id would have to be guessed at.
   */
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=21.2436178%2C78.7094154',
};

/** Canonical origin, used for absolute URLs in metadata and structured data. */
export const SITE_URL = 'https://dreamasiaworld.com';

/** The five business categories the brief asks the site to present. */
export const EXPERIENCES = [
  { name: 'Water Park', path: '/WaterPark' },
  { name: 'Adventure Park', path: '/AdventurePark' },
  { name: 'Amusement Park', path: '/AmusementPark' },
  { name: 'Resort of Asia', path: '/Hotels' },
  { name: 'Destination Weddings', path: '/Weddings' },
];

/** Existing booking destinations. Unchanged — the site only links out to these. */
export const BOOKING_URL = 'https://membership.dreamasiaworld.com/drmw/5555555555';
/**
 * Tixera ticket-sale site. As of 2026-11-11 its API (dreamasiaapi.tixera.com)
 * times out and the page loads empty, so no live button links here — every
 * "Book Tickets" uses BOOKING_URL. Switch back once Tixera is working again.
 */
export const TICKETS_URL = 'https://tickets.dreamasiaworld.com/sale/landing';

/**
 * Official social accounts, each checked on 2026-11-12 (profile names:
 * "Dreamasia | Nagpur", "Dreamasia (@dreamasia)", "dreamasia",
 * "Dreamasia Weddings", "Dreamasia" on LinkedIn).
 */
export const SOCIALS = [
  { key: 'instagram', label: 'Instagram', handle: '@dreamasia', href: 'https://www.instagram.com/dreamasia/' },
  { key: 'facebook', label: 'Facebook', handle: 'dreamasiaworld', href: 'https://www.facebook.com/dreamasiaworld/' },
  { key: 'youtube', label: 'YouTube', handle: '@dreamasiaworld', href: 'https://www.youtube.com/@dreamasiaworld' },
  { key: 'linkedin', label: 'LinkedIn', handle: 'Dreamasia', href: 'https://www.linkedin.com/company/dreamasia/' },
];

/** The weddings team's own channel (source of the Weddings and Stays hero films). */
export const WEDDINGS_YOUTUBE = 'https://www.youtube.com/@DestinationWeddingDreamasia';

/**
 * Google Business Profile reviews. Place ID read from the listing itself and
 * matched to the map pin's CID (0x3baef880e5c893e1). The rating and count are
 * a snapshot from 2026-11-12 — update them now and then; the buttons always
 * open the live listing.
 */
const PLACE_ID = 'ChIJl_LiDWL31DsR4ZPI5YD4rjs';
export const GOOGLE_REVIEWS = {
  rating: 4.4,
  count: 3711,
  readUrl: `https://search.google.com/local/reviews?placeid=${PLACE_ID}`,
  writeUrl: `https://search.google.com/local/writereview?placeid=${PLACE_ID}`,
};
