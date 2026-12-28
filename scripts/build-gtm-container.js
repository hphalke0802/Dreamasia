/**
 * Builds docs/gtm-dreamasia-tracking.json, the GTM container (GTM-MVM9SS8H)
 * that forwards the site's dataLayer events to GA4 and the Meta Pixel.
 *
 *   node scripts/build-gtm-container.js
 *
 * Import it in GTM: Admin > Import container > choose the file > workspace
 * "Default" > MERGE > "Overwrite conflicting tags, triggers and variables".
 * Never choose Overwrite as the import mode: that deletes the Google tag
 * (G-TX8ES2BFGF), which lives only in GTM. Tag, trigger and variable ids
 * are fixed, so re-importing updates these items instead of duplicating them.
 * The plan behind every tag is docs/tracking-plan.md.
 */
const fs = require('fs');
const path = require('path');

const GA4_ID = 'G-TX8ES2BFGF';
const PIXEL_ID = '1533953145456302';
const MAIN_HOST = 'dreamasiaworld.com';
const BOOKING_HOST = 'membership.dreamasiaworld.com';

const T = (key, value) => ({ type: 'TEMPLATE', key, value: String(value) });
const B = (key, value) => ({ type: 'BOOLEAN', key, value: String(value) });
const base = { accountId: '0', containerId: '0' };

/* ---------- Variables ---------- */

const DLV_NAMES = [
  // links and content
  'link_url', 'link_text', 'click_location', 'social_network', 'review_action', 'destination_type',
  'content_name', 'content_category', 'video_title', 'faq_question', 'section_id', 'engaged_seconds',
  'page_type', 'page_name', 'broken_path', 'broken_referrer',
  // enquiry funnel
  'form_page', 'enquiry_type', 'lead_method', 'group_size', 'enquiry_detail', 'days_to_visit', 'visit_month',
  'visit_weekday', 'nights', 'rooms', 'first_field', 'invalid_field', 'last_field', 'fields_filled',
  'lead_source', 'lead_medium', 'lead_campaign', 'landing_page',
  // booking purchase
  'ecommerce', 'ecommerce.transaction_id', 'ecommerce.value',
];
let vid = 300;
const variables = DLV_NAMES.map((name) => ({
  ...base,
  variableId: String(vid++),
  name: `DLV - ${name}`,
  type: 'v',
  parameter: [{ type: 'INTEGER', key: 'dataLayerVersion', value: '2' }, B('setDefaultValue', false), T('name', name)],
}));

const cjs = (id, name, js) => ({ ...base, variableId: String(id), name, type: 'jsm', parameter: [T('javascript', js)] });

// Page type from the address, for tags that do not come with a dataLayer event
// (scroll depth, the Google tag's content group). Mirrors PAGES in app/_ui/Tracking.js.
variables.push(
  cjs(
    390,
    'CJS - Page type',
    `function () {
  if ({{Page Hostname}} === '${BOOKING_HOST}') return 'Booking';
  var p = ({{Page Path}} || '/').replace(/\\/+$/, '') || '/';
  var map = {
    '/': 'Home', '/WaterPark': 'Park', '/AdventurePark': 'Park', '/AmusementPark': 'Park',
    '/Hotels': 'Stays', '/Navbar/Components/PlaceToStay': 'Stays', '/Weddings': 'Weddings',
    '/Corporates': 'Groups', '/Offers': 'Offers', '/Footer/Components/ContactUs': 'Contact',
    '/Footer/Components/AboutUs': 'About', '/Footer/Components/Booking': 'Policy',
    '/Footer/Components/PrivacyPolicy': 'Policy', '/Footer/Components/Refund': 'Policy',
    '/LostItemsReport': 'Support'
  };
  return map[p] || 'Other';
}`
  ),
  // Text of the button or link that was clicked, even when the click lands on an icon inside it.
  cjs(
    391,
    'CJS - Clicked button text',
    `function () {
  var el = {{Click Element}};
  var b = el && el.closest ? el.closest('button, a, [role="button"]') : null;
  return b ? (b.innerText || b.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 100) : '';
}`
  )
);

const builtInVariable = [
  'EVENT', 'PAGE_URL', 'PAGE_HOSTNAME', 'PAGE_PATH', 'REFERRER', 'CLICK_ELEMENT', 'CLICK_TEXT',
  'SCROLL_DEPTH_THRESHOLD', 'SCROLL_DEPTH_UNITS', 'SCROLL_DEPTH_DIRECTION',
].map((type) => ({ ...base, type, name: {
  EVENT: 'Event', PAGE_URL: 'Page URL', PAGE_HOSTNAME: 'Page Hostname', PAGE_PATH: 'Page Path', REFERRER: 'Referrer',
  CLICK_ELEMENT: 'Click Element', CLICK_TEXT: 'Click Text', SCROLL_DEPTH_THRESHOLD: 'Scroll Depth Threshold',
  SCROLL_DEPTH_UNITS: 'Scroll Depth Units', SCROLL_DEPTH_DIRECTION: 'Scroll Direction',
}[type] }));

/* ---------- Triggers ---------- */

const cond = (type, arg0, arg1, extra = []) => ({ type, parameter: [T('arg0', arg0), T('arg1', arg1), ...extra] });
const onMain = cond('EQUALS', '{{Page Hostname}}', MAIN_HOST);
const onBooking = cond('EQUALS', '{{Page Hostname}}', BOOKING_HOST);
const ce = (id, name, eventOrRegex, filter = []) => ({
  ...base,
  triggerId: String(id),
  name,
  type: 'CUSTOM_EVENT',
  customEventFilter: [
    eventOrRegex.startsWith('^')
      ? cond('MATCH_REGEX', '{{_event}}', eventOrRegex)
      : cond('EQUALS', '{{_event}}', eventOrRegex),
  ],
  ...(filter.length ? { filter } : {}),
});

const CLICK_EVENTS = [
  'book_tickets_click', 'click_call', 'click_whatsapp', 'click_email', 'click_directions', 'click_social',
  'click_review', 'nav_click', 'faq_open', 'video_play', 'video_sound_on', 'section_view', 'engaged_time',
  'page_not_found',
];
const FUNNEL_EVENTS = ['generate_lead', 'enquiry_start', 'enquiry_error', 'enquiry_abandon', 'enquiry_send_failed'];

const paymentResult = [onBooking, cond('CONTAINS', '{{Page Path}}', 'payment-result')];

const triggers = [
  ce(201, 'CE - Site events for GA4', `^(${CLICK_EVENTS.join('|')})$`),
  ce(202, 'CE - generate_lead', 'generate_lead'),
  ce(203, 'CE - book_tickets_click', 'book_tickets_click'),
  ce(204, 'CE - Contact clicks (call, WhatsApp, email)', '^click_(call|whatsapp|email)$'),
  ce(205, 'CE - click_directions', 'click_directions'),
  ce(206, 'CE - page_content_view', 'page_content_view'),
  ce(207, 'CE - Enquiry funnel for GA4', `^(${FUNNEL_EVENTS.join('|')})$`),
  ce(208, 'CE - purchase', 'purchase'),
  ce(209, 'CE - engaged_time 60s', 'engaged_time', [cond('EQUALS', '{{DLV - engaged_seconds}}', '60')]),
  { ...base, triggerId: '210', name: 'DOM Ready - Booking payment result', type: 'DOM_READY', filter: paymentResult },
  { ...base, triggerId: '211', name: 'History - Booking payment result', type: 'HISTORY_CHANGE', filter: paymentResult },
  { ...base, triggerId: '212', name: 'Page View - Booking site', type: 'PAGEVIEW', filter: [onBooking] },
  { ...base, triggerId: '213', name: 'History - Booking site', type: 'HISTORY_CHANGE', filter: [onBooking] },
  {
    ...base,
    triggerId: '214',
    name: 'Click - Booking pay button',
    type: 'CLICK',
    filter: [
      onBooking,
      cond('MATCH_REGEX', '{{CJS - Clicked button text}}', '^(pay amount|pay now|proceed to pay(ment)?|make payment)$', [B('ignore_case', true)]),
    ],
  },
  {
    ...base,
    triggerId: '215',
    name: 'Scroll - 25/50/75/90% (main site)',
    type: 'SCROLL_DEPTH',
    filter: [onMain],
    parameter: [
      B('verticalThresholdOn', true),
      T('verticalThresholdUnits', 'PERCENT'),
      T('verticalThresholdsPercent', '25,50,75,90'),
      B('horizontalThresholdOn', false),
      T('triggerStartOption', 'WINDOW_LOAD'),
    ],
  },
  {
    ...base,
    triggerId: '216',
    name: 'Scroll - 75% (main site, for Meta)',
    type: 'SCROLL_DEPTH',
    filter: [onMain],
    parameter: [
      B('verticalThresholdOn', true),
      T('verticalThresholdUnits', 'PERCENT'),
      T('verticalThresholdsPercent', '75'),
      B('horizontalThresholdOn', false),
      T('triggerStartOption', 'WINDOW_LOAD'),
    ],
  },
];

/* ---------- Tags ---------- */

const tagCommon = { tagFiringOption: 'ONCE_PER_EVENT', monitoringMetadata: { type: 'MAP' }, consentSettings: { consentStatus: 'NOT_SET' } };
const paramTable = (names) => ({
  type: 'LIST',
  key: 'eventSettingsTable',
  list: names.map(([p, v]) => ({ type: 'MAP', map: [T('parameter', p), T('parameterValue', v || `{{DLV - ${p}}}`)] })),
});
const ga4 = (id, name, eventName, triggerIds, params, ecommerce = false) => ({
  ...base,
  tagId: String(id),
  name,
  type: 'gaawe',
  parameter: [
    B('sendEcommerceData', ecommerce),
    ...(ecommerce ? [T('getEcommerceDataFrom', 'dataLayer')] : []),
    T('eventName', eventName),
    T('measurementIdOverride', GA4_ID),
    ...(params.length ? [paramTable(params)] : []),
  ],
  firingTriggerId: triggerIds.map(String),
  ...tagCommon,
});
const html = (id, name, code, triggerIds, extra = {}) => ({
  ...base,
  tagId: String(id),
  name,
  type: 'html',
  parameter: [T('html', code.trim()), B('supportDocumentWrite', false)],
  firingTriggerId: triggerIds.map(String),
  ...tagCommon,
  ...extra,
});

/** A Meta event, only when the pixel is on the page. eventID lets Meta drop duplicates. */
const meta = (call, eventName, data, eventId = "'da-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10)") => `
<script>
(function () {
  // On dreamasiaworld.com the base pixel is in the site code (app/layout.js);
  // on the booking site it is the "Meta - Base pixel (booking site)" tag.
  if (typeof window.fbq !== 'function') return;
  window.fbq('${call}', '${eventName}', ${data}, { eventID: ${eventId} });
})();
</script>`;

const CLICK_PARAMS = [
  ['page_type'], ['page_name'], ['link_url'], ['link_text'], ['click_location'], ['destination_type'],
  ['social_network'], ['review_action'], ['video_title'], ['faq_question'], ['section_id'], ['engaged_seconds'],
  ['broken_path'], ['broken_referrer'],
];
const FUNNEL_PARAMS = [
  ['page_type'], ['form_page'], ['enquiry_type'], ['lead_method'], ['group_size'], ['enquiry_detail'],
  ['days_to_visit'], ['visit_month'], ['visit_weekday'], ['nights'], ['rooms'], ['first_field'], ['invalid_field'],
  ['last_field'], ['fields_filled'], ['lead_source'], ['lead_medium'], ['lead_campaign'], ['landing_page'],
];

const PURCHASE_DETECTOR = `
<script>
/*
 * Booking purchase, read from the booking app's own receipt data.
 * The payment-result page is reached from CCAvenue with ?orderId=&reqId=&status=.
 * This asks the same endpoint the receipt uses for the order, and only when
 * the order status is Success pushes one GA4 "purchase" with the amount paid
 * (the receipt's Grand Total). Sent once per order on this browser.
 * No customer details are read or sent.
 */
(function () {
  var q = new URLSearchParams(window.location.search);
  var id = q.get('orderId') || '';
  var req = q.get('reqId') || '';
  if (!id && !req) return;
  var key = 'da_purchase_' + (id || req);
  try { if (window.localStorage.getItem(key)) return; } catch (e) {}
  function list(x) {
    if (!x) return [];
    if (Array.isArray(x)) return x;
    if (typeof x === 'string') { try { var y = JSON.parse(x); return Array.isArray(y) ? y : []; } catch (e) { return []; } }
    return [];
  }
  function num(x) { var n = Number(x); return isFinite(n) ? n : 0; }
  fetch('https://${BOOKING_HOST}/PaymentApi/GetPaymentResultDetails?orderId=' + encodeURIComponent(id) + '&reqId=' + encodeURIComponent(req))
    .then(function (r) { return r.json(); })
    .then(function (r) {
      var ok = r && (r.responseStatus === true || String(r.ResponseStatus || '').toLowerCase() === 'success') && r.Data;
      if (!ok) return;
      var pay = list(r.Data.PaymentDetails)[0] || {};
      var packs = list(r.Data.PackageDetails);
      var status = String(pay.ORDER_STATUS || q.get('status') || '').toLowerCase();
      if (status !== 'success') return;
      var sum = 0, tax = 0;
      var items = packs.map(function (p) {
        sum += num(p.TOTAL_AMOUNT);
        tax += num(p.GST_AMOUNT);
        return {
          item_id: String(p.PROD_CODE || p.PROD_NAME || 'package'),
          item_name: String(p.PROD_NAME || 'Package'),
          item_category: 'Park tickets',
          price: num(p.RATE),
          quantity: num(p.PROD_QTY) || 1,
          discount: num(p.DISCOUNT_AMOUNT)
        };
      });
      var value = num(pay.ACTUAL_AMOUNT) || num(pay.ORDER_AMOUNT) || sum;
      if (!(value > 0)) return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ ecommerce: null });
      window.dataLayer.push({
        event: 'purchase',
        page_type: 'Booking',
        ecommerce: {
          transaction_id: String(pay.ORDER_ID || id),
          value: Math.round(value * 100) / 100,
          tax: Math.round(tax * 100) / 100,
          currency: 'INR',
          coupon: num(pay.DISCOUNT_AMOUNT) || num(pay.ORDER_DISCOUNT_AMOUNT) ? 'discount' : undefined,
          items: items
        }
      });
      try { window.localStorage.setItem(key, '1'); } catch (e) {}
    })['catch'](function () {});
})();
</script>`;

const BOOKING_PIXEL = `
<script>
// Meta Pixel for the booking site only (membership.dreamasiaworld.com).
// dreamasiaworld.com loads its own pixel in the site code, so this tag is
// limited to the booking host; never widen its trigger.
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
if (!window.__daPixelInit) { window.__daPixelInit = true; fbq('init', '${PIXEL_ID}'); }
fbq('track', 'PageView');
</script>`;

const tags = [
  // GA4
  ga4(101, 'GA4 Event - Site events', '{{Event}}', [201], CLICK_PARAMS),
  ga4(107, 'GA4 Event - Enquiry funnel', '{{Event}}', [207], FUNNEL_PARAMS),
  ga4(108, 'GA4 Event - scroll_depth', 'scroll_depth', [215], [
    ['percent_scrolled', '{{Scroll Depth Threshold}}'],
    ['page_type', '{{CJS - Page type}}'],
  ]),
  ga4(109, 'GA4 Event - purchase (booking)', 'purchase', [208], [['page_type', 'Booking']], true),
  ga4(110, 'GA4 Event - begin_checkout (booking pay click)', 'begin_checkout', [214], [
    ['page_type', 'Booking'],
    ['link_text', '{{CJS - Clicked button text}}'],
    ['currency', 'INR'],
  ]),

  // Meta, main site (base pixel is in the site code)
  html(102, 'Meta - Lead (enquiry form sent)', meta('track', 'Lead', '{content_name: {{DLV - form_page}}, content_category: {{DLV - enquiry_type}}}'), [202]),
  html(103, 'Meta - InitiateCheckout (Book Tickets click)', meta('track', 'InitiateCheckout', "{content_name: {{DLV - link_text}}, content_category: 'Park tickets', currency: 'INR'}"), [203]),
  html(104, 'Meta - Contact (call, WhatsApp, email)', meta('track', 'Contact', '{content_name: {{Event}}}'), [204]),
  html(105, 'Meta - FindLocation (directions)', meta('track', 'FindLocation', '{}'), [205]),
  html(106, 'Meta - ViewContent (business pages)', meta('track', 'ViewContent', '{content_name: {{DLV - content_name}}, content_category: {{DLV - content_category}}}'), [206]),
  html(111, 'Meta - EngagedVisitor (60s on a page)', meta('trackCustom', 'EngagedVisitor', '{page_type: {{DLV - page_type}}, seconds: 60}'), [209]),
  html(112, 'Meta - ScrollDepth75', meta('trackCustom', 'ScrollDepth75', '{page_type: {{CJS - Page type}}}'), [216]),

  // Booking site (needs the GTM snippet on membership.dreamasiaworld.com)
  html(113, 'Meta - Base pixel (booking site)', BOOKING_PIXEL, [212, 213]),
  html(114, 'Meta - AddPaymentInfo (booking pay click)', meta('track', 'AddPaymentInfo', "{content_category: 'Park tickets', currency: 'INR'}"), [214]),
  html(
    115,
    'Meta - Purchase (booking)',
    meta(
      'track',
      'Purchase',
      "{value: ({{DLV - ecommerce}} || {}).value, currency: 'INR', content_type: 'product', contents: ((({{DLV - ecommerce}} || {}).items) || []).map(function (i) { return { id: i.item_id, quantity: i.quantity }; })}",
      "'purchase-' + {{DLV - ecommerce.transaction_id}}"
    ),
    [208]
  ),
  html(116, 'cHTML - Booking purchase detector', PURCHASE_DETECTOR, [210, 211]),
];

const container = {
  exportFormatVersion: 2,
  containerVersion: {
    path: 'accounts/0/containers/0/versions/0',
    accountId: '0',
    containerId: '0',
    containerVersionId: '0',
    container: {
      path: 'accounts/0/containers/0',
      accountId: '0',
      containerId: '0',
      name: 'Dreamasia tracking',
      publicId: 'GTM-MVM9SS8H',
      usageContext: ['WEB'],
      fingerprint: '0',
      tagManagerUrl: 'https://tagmanager.google.com/',
    },
    tag: tags,
    trigger: triggers,
    variable: variables,
    builtInVariable,
    fingerprint: '0',
  },
};

const out = path.join(__dirname, '..', 'docs', 'gtm-dreamasia-tracking.json');
fs.writeFileSync(out, JSON.stringify(container, null, 2) + '\n');
console.log(`Wrote ${out}: ${tags.length} tags, ${triggers.length} triggers, ${variables.length} variables`);
