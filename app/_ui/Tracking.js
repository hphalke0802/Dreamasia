'use client';

/**
 * Site tracking: every meaningful action becomes one named dataLayer event.
 * Google Tag Manager (GTM-MVM9SS8H) forwards these to Google Analytics 4 and
 * to the Meta Pixel; tags, mappings and conversions live in GTM, not here.
 * The tracking plan with every event and parameter is in docs/tracking-plan.md.
 *
 * What is measured, on every page:
 *   - page_type / page_name on every event, so any report can be cut by page
 *   - link clicks, classified by destination (booking, call, WhatsApp, email,
 *     directions, social, review) and internal navigation (nav_click)
 *   - section_view: each section scrolled into view, once per page view
 *   - engaged_time: 30 s, 60 s, 2 min and 5 min of visible time on a page
 *   - page_not_found on the 404 page
 *   - where the visit came from (UTM tags, ad click ids, referrer), kept for
 *     the session and for the first visit, and attached to every lead
 * Scroll depth (25/50/75/90 %) comes from GTM's own scroll trigger.
 *
 * No personal data is ever pushed: what a visitor types stays in the form.
 */
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const clean = (p) => (p || '/').replace(/\/+$/, '') || '/';

/** [page name, page type] per route. Page type is the GA4 content group. */
const PAGES = {
  '/': ['Home', 'Home'],
  '/WaterPark': ['Water Park', 'Park'],
  '/AdventurePark': ['Adventure Park', 'Park'],
  '/AmusementPark': ['Amusement Park', 'Park'],
  '/Hotels': ['Resort of Asia', 'Stays'],
  '/Navbar/Components/PlaceToStay': ['Places to stay', 'Stays'],
  '/Weddings': ['Destination Weddings', 'Weddings'],
  '/Corporates': ['Corporate & Group Outings', 'Groups'],
  '/Offers': ['Offers', 'Offers'],
  '/Footer/Components/ContactUs': ['Contact Us', 'Contact'],
  '/Footer/Components/AboutUs': ['About Us', 'About'],
  '/Footer/Components/Booking': ['Booking policy', 'Policy'],
  '/Footer/Components/PrivacyPolicy': ['Privacy policy', 'Policy'],
  '/Footer/Components/Refund': ['Refund policy', 'Policy'],
  '/LostItemsReport': ['Lost & found', 'Support'],
};

/** Page types that count as a business page view (Meta ViewContent). */
const BUSINESS = new Set(['Home', 'Park', 'Stays', 'Weddings', 'Groups', 'Offers']);

export function pageInfo(path = typeof window !== 'undefined' ? window.location.pathname : '/') {
  const p = PAGES[clean(path)];
  return p ? { page_name: p[0], page_type: p[1] } : { page_name: clean(path), page_type: 'Other' };
}

/**
 * Every parameter any event uses. GTM's data layer remembers values between
 * pushes, so without a reset a section_view would still carry the link_url
 * of the last click. Each push clears the ones it does not set.
 * Keep in step with DLV_NAMES in scripts/build-gtm-container.js.
 */
const PARAMS = [
  'link_url', 'link_text', 'click_location', 'social_network', 'review_action', 'destination_type',
  'content_name', 'content_category', 'video_title', 'faq_question', 'section_id', 'engaged_seconds',
  'broken_path', 'broken_referrer', 'form_page', 'enquiry_type', 'lead_method', 'group_size', 'enquiry_detail',
  'days_to_visit', 'visit_month', 'visit_weekday', 'nights', 'rooms', 'first_field', 'invalid_field', 'last_field',
  'fields_filled', 'lead_source', 'lead_medium', 'lead_campaign', 'landing_page', 'first_source', 'first_visit',
];
const CLEARED = Object.fromEntries(PARAMS.map((k) => [k, undefined]));

/** Push one event to the dataLayer (GTM reads it), tagged with the page. Safe before GTM loads. */
export function track(event, params = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ...CLEARED, event, ...pageInfo(), ...params });
}

/* ---------- Where the visit came from ---------- */

const FIRST_KEY = 'da_first_touch';
const SESSION_KEY = 'da_session_touch';
const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|yandex|baidu|ecosia)\./i;
const SOCIAL_REF = /(^|\.)(facebook|instagram|youtube|linkedin|t\.co|twitter|x\.com|pinterest|whatsapp)\b/i;
const AI_REF = /(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/i;

/** Source, medium and campaign of this landing, from UTM tags, ad click ids or the referrer. */
function readTouch() {
  const q = new URLSearchParams(window.location.search);
  const utm = (k) => (q.get(`utm_${k}`) || '').slice(0, 100);
  let ref = '';
  try {
    ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : '';
  } catch {}
  if (/(^|\.)dreamasiaworld\.com$/i.test(ref)) ref = '';
  const t = {
    source: utm('source'),
    medium: utm('medium'),
    campaign: utm('campaign'),
    ad_click: q.get('gclid') || q.get('gbraid') || q.get('wbraid') ? 'google' : q.get('fbclid') ? 'meta' : '',
    landing_page: clean(window.location.pathname),
  };
  if (!t.source) {
    if (t.ad_click === 'google') Object.assign(t, { source: 'google', medium: 'cpc' });
    else if (t.ad_click === 'meta') Object.assign(t, { source: 'facebook', medium: 'paid_social' });
    else if (!ref) Object.assign(t, { source: '(direct)', medium: '(none)' });
    else if (AI_REF.test(ref)) Object.assign(t, { source: ref, medium: 'ai_assistant' });
    else if (SEARCH.test(ref)) Object.assign(t, { source: ref.split('.')[0], medium: 'organic' });
    else if (SOCIAL_REF.test(ref)) Object.assign(t, { source: ref.split('.')[0], medium: 'social' });
    else Object.assign(t, { source: ref, medium: 'referral' });
  }
  return t;
}

function load(kind, key) {
  try {
    return JSON.parse(kind.getItem(key) || 'null');
  } catch {
    return null;
  }
}

/** Keep this session's touch (replaced only by a new campaign or ad click) and the first-ever touch. */
function captureTouch() {
  try {
    const now = readTouch();
    if (!load(sessionStorage, SESSION_KEY) || now.campaign || now.ad_click) sessionStorage.setItem(SESSION_KEY, JSON.stringify(now));
    if (!load(localStorage, FIRST_KEY)) localStorage.setItem(FIRST_KEY, JSON.stringify({ ...now, date: new Date().toISOString().slice(0, 10) }));
  } catch {}
}

/** The lead's source, for the enquiry Sheet and the generate_lead event. */
export function leadSource() {
  if (typeof window === 'undefined') return {};
  const s = load(sessionStorage, SESSION_KEY) || {};
  const f = load(localStorage, FIRST_KEY) || {};
  return {
    lead_source: s.source || '(direct)',
    lead_medium: s.medium || '(none)',
    lead_campaign: s.campaign || '',
    landing_page: s.landing_page || '',
    first_source: f.source ? `${f.source} / ${f.medium}` : '',
    first_visit: f.date || '',
  };
}

/* ---------- Clicks ---------- */

const SOCIAL = [
  [/instagram\.com/, 'instagram'],
  [/facebook\.com/, 'facebook'],
  [/youtube\.com|youtu\.be/, 'youtube'],
  [/linkedin\.com/, 'linkedin'],
];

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
  // Internal navigation: which menu items and cards move people between pages.
  if (url.origin === window.location.origin && !href.startsWith('#')) {
    const to = clean(url.pathname);
    if (to !== clean(window.location.pathname)) return ['nav_click', { ...base, link_url: to, destination_type: pageInfo(to).page_type }];
  }
  return null;
}

/* ---------- Page-level engagement ---------- */

const ENGAGED_MARKS = [30, 60, 120, 300];

/** engaged_time at each mark of visible (tab in front) time on this page. Returns a stop function. */
function watchEngagement() {
  let visibleMs = 0;
  let since = document.visibilityState === 'visible' ? Date.now() : null;
  let next = 0;
  const tick = () => {
    const ms = visibleMs + (since ? Date.now() - since : 0);
    while (next < ENGAGED_MARKS.length && ms >= ENGAGED_MARKS[next] * 1000) {
      track('engaged_time', { engaged_seconds: ENGAGED_MARKS[next] });
      next += 1;
    }
  };
  const onVis = () => {
    if (document.visibilityState === 'visible') since = Date.now();
    else if (since) {
      visibleMs += Date.now() - since;
      since = null;
    }
  };
  document.addEventListener('visibilitychange', onVis);
  const timer = setInterval(tick, 5000);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onVis);
  };
}

/**
 * section_view once per section (by id) per page view, when it fills half the
 * screen (or, for a short section, is half visible). A ratio alone would miss
 * sections taller than two screens, which can never be 50% visible.
 */
function watchSections() {
  if (!('IntersectionObserver' in window)) return () => {};
  const seen = new Set();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const id = e.target.id;
        if (!e.isIntersecting || seen.has(id)) return;
        const need = Math.min(e.boundingClientRect.height, window.innerHeight) * 0.5;
        if (e.intersectionRect.height < need) return;
        seen.add(id);
        io.unobserve(e.target);
        track('section_view', { section_id: id });
      });
    },
    { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] }
  );
  // Sections render after hydration; look now and once shortly after.
  const scan = () => document.querySelectorAll('section[id]').forEach((s) => !seen.has(s.id) && io.observe(s));
  scan();
  const later = setTimeout(scan, 1500);
  return () => {
    clearTimeout(later);
    io.disconnect();
  };
}

export default function Tracking() {
  const pathname = usePathname();
  const lastPath = useRef(null);

  // Where this visit came from, before anything else.
  useEffect(() => {
    captureTouch();
  }, []);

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

  // Per page view: business page view for Meta, engaged time, section views.
  // GA4 records its own page_view on every route change.
  useEffect(() => {
    const path = clean(pathname);
    const page = pageInfo(path);
    if (path !== lastPath.current && BUSINESS.has(page.page_type)) {
      track('page_content_view', { content_name: page.page_name, content_category: page.page_type });
    }
    lastPath.current = path;
    const stopEngaged = watchEngagement();
    const stopSections = watchSections();
    return () => {
      stopEngaged();
      stopSections();
    };
  }, [pathname]);

  return null;
}

/** On the 404 page: reports the broken address so it can be redirected. */
export function TrackNotFound() {
  useEffect(() => {
    track('page_not_found', {
      page_type: '404',
      page_name: 'Not found',
      broken_path: window.location.pathname.slice(0, 200),
      broken_referrer: (document.referrer || '').split('?')[0].slice(0, 200),
    });
  }, []);
  return null;
}
