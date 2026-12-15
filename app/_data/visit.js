/**
 * "Plan your visit" facts for the home page: the parks table and the FAQ.
 * Everything is composed from park.js, so the answers people read, the FAQ
 * schema, llms.txt and pricing.txt always agree.
 */
import { ATTRACTION_HOURS, EVENTS_PHONE, MAIN_PHONE, NAP, PARK_HOURS, TICKET_PRICES } from './park';

const { waterPark, adventurePark, amusementPark } = ATTRACTION_HOURS;
const span = (h) => `${h.opens} to ${h.closes}`;
const { child, adult, senior } = TICKET_PRICES;

export const PARKS_TABLE = [
  { name: 'Water Park', path: '/WaterPark', hours: span(waterPark), inside: 'Wave pool, lazy river, rain dance, pirate-ship splash pool and two slide towers' },
  { name: 'Adventure Park', path: '/AdventurePark', hours: span(adventurePark), inside: '16 rides, including Rocket Ejector, Zip Rush, Cloud Rider and rope courses' },
  { name: 'Amusement Park', path: '/AmusementPark', hours: span(amusementPark), inside: 'Thrill, family and kids rides, with evening shows' },
];

export const VISIT_FAQS = [
  {
    q: 'Is Dream Asia World open on Tuesdays?',
    a: `Yes. Dream Asia World is open every day of the week, Tuesdays included, from ${span(PARK_HOURS)}.`,
  },
  {
    q: 'What are the timings of each park?',
    a: `The Water Park runs from ${span(waterPark)}, the Adventure Park from ${span(adventurePark)} and the Amusement Park from ${span(amusementPark)}. They open one after another, so you can visit all three in one day.`,
  },
  {
    q: 'How much are Dream Asia World tickets?',
    a: `Park tickets are ₹${child.price} for a child (${child.name}), ₹${adult.price} for an adult (${adult.name}) and ₹${senior.price} for a senior citizen (${senior.name}). Entry is free for children below 3.3 feet in height.`,
  },
  {
    q: 'Where is Dream Asia World?',
    a: `Dream Asia World is at ${NAP.locality} in ${NAP.district} district, ${NAP.region} ${NAP.postalCode}. Search for "${NAP.plusCode}, ${NAP.locality}" in Google Maps for directions to the gate.`,
  },
  {
    q: 'Can we stay overnight?',
    a: `Yes. There are three places to stay on the estate: Resort of Asia with 5 Bali-style villas, Wavy Stay with 21 air-conditioned rooms, and Palace Courtyard with 16 rooms and 2 dormitories. Call ${MAIN_PHONE.display} to check availability.`,
  },
  {
    q: 'Do you host weddings, school trips and corporate outings?',
    a: `Yes. Weddings are held at Palace Courtyard, Resort of Asia and Wavy Stay, and group rates for schools and companies start at 20 people. Call the bookings line on ${EVENTS_PHONE.display}.`,
  },
];
