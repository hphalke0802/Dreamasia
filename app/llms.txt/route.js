/**
 * /llms.txt — a plain-text brief for AI answer engines (the llmstxt.org
 * convention), so ChatGPT, Claude, Perplexity and Gemini can answer "where,
 * when, how much, who to call" from the park's own facts and cite the right
 * page. Built at export time from the same data the pages use (park.js,
 * pages.json), so it cannot drift from the site.
 */
import { NAP, PARK_HOURS, ATTRACTION_HOURS_LIST, TICKET_PRICES, FREE_ENTRY, MAIN_PHONE, EVENTS_PHONE, BOOKING_URL, SOCIALS } from '../_data/park';
import { VISIT_FAQS } from '../_data/visit';
import pagesData from '../_data/pages.json';
import { pageUrl } from '../_data/seo';

export const dynamic = 'force-static';

const { pages } = pagesData;

export function GET() {
  const link = (key) => {
    const p = pages.find((x) => x.key === key);
    return `[${p.name}](${pageUrl(p.path)}): ${p.cardSub}.`;
  };

  const text = `# ${NAP.brandName} (Dreamasia)

> ${NAP.brandName} is a leisure destination at ${NAP.locality}, ${NAP.district}, ${NAP.region}, India: a water park, an adventure park and an amusement park, with resort stays and destination wedding venues, all on one estate. Tagline: "Every corner, a new Asia".

## Key facts

- Address: ${NAP.addressLine} (${NAP.district} District, Maharashtra, India). Map: ${NAP.mapUrl}
- Park hours: ${PARK_HOURS.opens} to ${PARK_HOURS.closes}. Open every day of the week, Tuesdays included.
${ATTRACTION_HOURS_LIST.map((a) => `- ${a.name}: ${a.opens} to ${a.closes}`).join('\n')}
- The three parks run in sequence through the day, so one visit can take in all three.
- Tickets: ${Object.values(TICKET_PRICES).map((t) => `${t.name} (${t.who}) ₹${t.price}`).join(', ')}. ${FREE_ENTRY}. Price list: ${pageUrl('/').replace(/\/$/, '')}/pricing.txt
- Book tickets online: ${BOOKING_URL}
- Phone (tickets, stays, general): ${MAIN_PHONE.display}
- Phone (weddings, corporate and group bookings): ${EVENTS_PHONE.display}
- Email: ${NAP.email}
- Operated by ${NAP.legalName}

## Stays

- Resort of Asia: 5 thatched Bali-style villas with verandahs, lawns and a swimming pool.
- Wavy Stay: 21 modern air-conditioned rooms at the park entrance.
- Palace Courtyard: 16 rooms and 2 dormitories around a heritage-style courtyard beside the palace lawn.

## Common questions

${VISIT_FAQS.map((f) => `- ${f.q} ${f.a}`).join('\n')}

## Pages

- ${link('home')}
- ${link('water')}
- ${link('adventure')}
- ${link('amusement')}
- ${link('stays')}
- ${link('weddings')}
- ${link('corporates')}
- ${link('offers')}
- ${link('about')}
- ${link('contact')}

## Policies

- ${link('booking')}
- ${link('refund')}
- ${link('privacy')}

## Social

${SOCIALS.map((s) => `- ${s.label}: ${s.href}`).join('\n')}
`;

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
