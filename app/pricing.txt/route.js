/**
 * /pricing.txt — ticket prices as plain text for AI assistants that compare
 * options for people. Same data as the ticket cards. (.txt, not .md: the
 * live IIS server does not serve unknown file types.)
 */
import { BOOKING_URL, EVENTS_PHONE, FREE_ENTRY, MAIN_PHONE, NAP, PARK_HOURS, TICKET_PRICES } from '../_data/park';
import { pageUrl } from '../_data/seo';

export const dynamic = 'force-static';

export function GET() {
  const text = `# Ticket prices: ${NAP.brandName}, ${NAP.locality}, ${NAP.district}

Prices are per person, in Indian rupees (INR).

${Object.values(TICKET_PRICES).map((t) => `- ${t.name} (${t.who}): ₹${t.price}`).join('\n')}
- ${FREE_ENTRY}

Open every day, ${PARK_HOURS.opens} to ${PARK_HOURS.closes}.
Book online: ${BOOKING_URL}
Current offers: ${pageUrl('/Offers')}
Refunds and date changes: ${pageUrl('/Footer/Components/Refund')}

Group rates for schools and companies start at 20 people; ask for a quote on ${EVENTS_PHONE.display}.
Room rates depend on property and dates; ask on ${MAIN_PHONE.display}.
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
