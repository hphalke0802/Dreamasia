# Dream Asia World – tracking plan

Last updated: 26 Dec 2026

## How it fits together

- **The site** (`app/_ui/Tracking.js`, the enquiry form, videos and FAQs) pushes named events into `window.dataLayer`. It sends no names, phone numbers or emails.
- **Google Tag Manager** (GTM-MVM9SS8H, live as Version 3) forwards those events to:
  - **GA4** (G-TX8ES2BFGF), through the tag "GA4 Event - Site events".
  - the **Meta Pixel** (1533953145456302), through the "Meta - …" Custom HTML tags.
- **The Meta base pixel** (PageView) is loaded in `app/layout.js`, not in GTM. Do not add a second base-pixel tag in GTM, or every page view will count twice.
- **Importing the container again:** the file is `docs/gtm-dreamasia-tracking.json`. Use Admin → Import container → **Merge**. Never use Overwrite: it deletes the existing Google tag.

## Events

| dataLayer event | When it fires | Parameters | GA4 | Meta |
|---|---|---|---|---|
| `page_content_view` | A business page opens: Home, the Water, Adventure and Amusement parks, Stays, Weddings, Corporates, Offers | content_name, content_category | (page_view covers it) | ViewContent |
| `book_tickets_click` | Any click on a link to membership.dreamasiaworld.com / `/drmw/` | link_url, link_text, click_location | book_tickets_click (key event) | InitiateCheckout |
| `click_call` | `tel:` link | link_url, link_text, click_location | click_call (key event) | Contact |
| `click_whatsapp` | wa.me / WhatsApp link | link_url, link_text, click_location | click_whatsapp (key event) | Contact |
| `click_email` | `mailto:` link | link_url, link_text, click_location | click_email | Contact |
| `click_directions` | Google Maps link | link_url, link_text, click_location | click_directions | FindLocation |
| `click_social` | Instagram / Facebook / YouTube / LinkedIn link | social_network, link_url, click_location | click_social | – |
| `click_review` | Google review link | review_action, link_url, click_location | click_review | – |
| `enquiry_start` | First focus on an enquiry form | form_page, enquiry_type | enquiry_start | – |
| `generate_lead` | Enquiry form sent (WhatsApp or email), once per submission | form_page, enquiry_type, lead_method, group_size | generate_lead (key event) | Lead |
| `faq_open` | An FAQ answer is opened | faq_question | faq_open | – |
| `video_play` | A feature video starts | video_title | video_play | – |
| `video_sound_on` | Sound is turned on for a guest video | video_title | video_sound_on | – |

**GA4 key events.** generate_lead, book_tickets_click, click_call and click_whatsapp are key events, counted once per session. purchase is a built-in key event.

**GA4 custom dimensions (event scope).** Form page, Enquiry type, Lead method, Click location, Social network and Video title.

**Clicks are intent, not sales.** A click on Book Tickets, call or WhatsApp shows interest, not a sale. If these are imported into Google Ads, set them as **Secondary** conversions. Only generate_lead, and purchase once it exists, should be Primary.

## Purchases – needed from the booking system

Ticket and room payments happen on **membership.dreamasiaworld.com/drmw/**, which is a separate system. This website only links to it, so it cannot see when a payment succeeds. Tracking purchases needs the booking system's developer to make three changes.

1. **Add the same GTM container (GTM-MVM9SS8H)** to every booking page. Place it in `<head>`, plus the `<noscript>` iframe right after `<body>`.

2. **On the payment-success (confirmation) page only**, after the payment is confirmed on the server, push this. Push it once per order, and never on a refresh or a revisit:

```html
<script>
  window.dataLayer = window.dataLayer || [];
  dataLayer.push({ ecommerce: null });
  dataLayer.push({
    event: 'purchase',
    ecommerce: {
      transaction_id: 'ORDER_ID',        // the booking/order number, unique per order
      value: 2598.00,                    // amount actually paid, in rupees
      tax: 0,
      currency: 'INR',
      items: [
        { item_id: 'waterpark-adult', item_name: 'Water Park – Adult', item_category: 'Water Park', price: 1299.00, quantity: 2 }
      ]
    }
  });
</script>
```

   - Do not put the customer's name, phone or email in this push.
   - If an order is refunded or cancelled, tell the marketing team. GA4 refunds can be sent later with a `refund` event that carries the same transaction_id.

3. **Tell the marketing team when step 2 is live.** They will then add two tags in GTM:
   - **GA4.** A "GA4 Event" tag with event name `purchase` and "Send Ecommerce data" turned on (source: Data Layer). It fires on a Custom Event trigger called `purchase`.
   - **Meta.** First add a Data Layer Variable named "DLV - ecommerce", reading `ecommerce`. Then add a Custom HTML tag that fires on the same trigger:

```html
<script>
  var e = {{DLV - ecommerce}} || {};
  fbq('track', 'Purchase', { value: e.value, currency: e.currency || 'INR', content_type: 'product',
    contents: (e.items || []).map(function (i) { return { id: i.item_id, quantity: i.quantity }; }) },
    { eventID: 'purchase-' + e.transaction_id });
</script>
```

   - If the booking system also sends Purchase to Meta from its server (Conversions API), it must use the same `eventID` (`purchase-` + order number), so that Meta counts each sale once.
   - The booking domain must also have the Meta base pixel. Without it, `fbq` is undefined. Add it there, or add a base-pixel tag in GTM that fires only on membership.dreamasiaworld.com.

## Checking it works (5 minutes)

1. In GTM, click **Preview** and enter https://dreamasiaworld.com/. Click Book Tickets, a phone number and a WhatsApp link, then send a test enquiry with an obvious test name. Each action should show its event and fire exactly one GA4 tag and one Meta tag.
2. **GA4.** Open Admin → DebugView, or Reports → Realtime. The events should appear within seconds.
3. **Meta.** Open Events Manager → the pixel → **Test events**, and enter the site URL. You should see PageView, ViewContent, InitiateCheckout, Contact and Lead.
4. Delete the test enquiry from the Google Sheet.
