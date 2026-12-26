'use client';

/**
 * Site tracking: every meaningful action becomes one named dataLayer event.
 * Google Tag Manager (GTM-MVM9SS8H) forwards these to Google Analytics 4 and
 * to the Meta Pixel; tags, mappings and conversions live in GTM, not here.
 * The tracking plan with every event and parameter is in docs/tracking-plan.md.
 *
 * Clicks are classified by where a link goes, from one listener, so every
 * booking button, phone number and WhatsApp link on every page is covered,
 * including ones added later. No personal data is ever pushed: form fields
 * the visitor types never leave the form through tracking.
 */
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/** Push one event to the dataLayer (GTM reads it). Safe before GTM loads. */
export function track(event, params = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

/** Business pages, for Meta ViewContent and the GA4 page_type parameter. */
const PAGE_TYPES = {
  '/': ['Home', 'Home'],
  '/WaterPark': ['Water Park', 'Park'],
  '/AdventurePark': ['Adventure Park', 'Park'],
  '/AmusementPark': ['Amusement Park', 'Park'],
  '/Hotels': ['Resort of Asia', 'Stays'],
  '/Weddings': ['Destination Weddings', 'Weddings'],
  '/Corporates': ['Corporate & Group Outings', 'Groups'],
  '/Offers': ['Offers', 'Offers'],
};

const SOCIAL = [
  [/instagram\.com/, 'instagram'],
  [/facebook\.com/, 'facebook'],
  [/youtube\.com|youtu\.be/, 'youtube'],
  [/linkedin\.com/, 'linkedin'],
];

const clean = (p) => (p || '/').replace(/\/+$/, '') || '/';

/** Where on the page a click happened: the nearest section id, header or footer. */
function locationOf(el) {
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  if (el.closest('[role="dialog"]')) return 'menu';
  const section = el.closest('section[id], [id]');
  return section && section.id ? section.id : 'page';
}

const textOf = (a) => (a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100);

/** Classify a link click into one tracking event, or null for ordinary links. */
function classify(a) {
  const href = a.getAttribute('href') || '';
  let url;
  try {
    url = new URL(a.href, window.location.href);
  } catch {
    return null;
  }
  const base = { link_url: url.href.split('?')[0], link_text: textOf(a), click_location: locationOf(a) };

  if (/^tel:/i.test(href)) return ['click_call', { ...base, link_url: href.split('?')[0] }];
  if (/^mailto:/i.test(href)) return ['click_email', { ...base, link_url: href.split('?')[0] }];
  if (/(^|\.)wa\.me$|whatsapp\.com$/i.test(url.hostname)) return ['click_whatsapp', base];
  if (/membership\.dreamasiaworld\.com/i.test(url.hostname) || /^\/drmw\//i.test(url.pathname)) {
    return ['book_tickets_click', base];
  }
  if (/google\.[a-z.]+$/i.test(url.hostname) && /\/maps|maps\.google/i.test(url.href)) return ['click_directions', base];
  if (/search\.google\.com$/i.test(url.hostname) && /writereview/i.test(url.pathname)) return ['click_review', { ...base, review_action: 'write' }];
  if (/search\.google\.com$/i.test(url.hostname) && /reviews/i.test(url.pathname)) return ['click_review', { ...base, review_action: 'read' }];
  for (const [re, network] of SOCIAL) if (re.test(url.hostname)) return ['click_social', { ...base, social_network: network }];
  return null;
}

export default function Tracking() {
  const pathname = usePathname();
  const lastPath = useRef(null);

  // One listener for every link on every page (capture phase: runs even when
  // a handler later stops the event or navigates away).
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a) return;
      const hit = classify(a);
      if (hit) track(hit[0], hit[1]);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // Business page views (also after in-site navigation), for Meta ViewContent.
  // GA4 records its own page_view on every route change, so this is not sent there.
  useEffect(() => {
    const path = clean(pathname);
    if (path === lastPath.current) return;
    lastPath.current = path;
    const page = PAGE_TYPES[path];
    if (page) track('page_content_view', { content_name: page[0], content_category: page[1] });
  }, [pathname]);

  return null;
}
