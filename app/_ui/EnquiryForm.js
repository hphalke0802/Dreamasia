'use client';

/**
 * Booking enquiry form, one per page, shaped to what that page books.
 *
 * The site is a static export with no server of its own, so a submitted form
 * goes two ways (client decision, Dec 2026):
 *   - WhatsApp: opens a chat with the right booking line, the enquiry already
 *     typed out. Always available.
 *   - Email: posted to Web3Forms, which forwards it to the park's inbox. Only
 *     shown once WEB3FORMS_KEY is set in app/_data/park.js.
 *
 * Weddings and Corporates go to the events desk (EVENTS_PHONE); everything
 * else to the main line.
 *
 * Every enquiry is also recorded in the "Dreamasia website enquiries" Google
 * Sheet, on the tab named after the page (ENQUIRY_SHEET_URL, see
 * scripts/enquiries-sheet.gs). It is logged when the visitor presses send, so
 * an enquiry is kept even if they never press Send inside WhatsApp.
 */
import React, { useId, useRef, useState } from 'react';
import { IoCallOutline, IoLogoWhatsapp, IoMailOutline, IoCheckmarkCircle } from 'react-icons/io5';
import { Section, SectionHeading } from '@/app/_ui/PageKit';
import { track } from '@/app/_ui/Tracking';
import { ENQUIRY_SHEET_URL, EVENTS_PHONE, MAIN_PHONE, WEB3FORMS_KEY } from '@/app/_data/park';

const GUESTS = { name: 'guests', label: 'Number of guests', type: 'number', min: 1 };

/** Google Sheet tab per kind of form, when the page does not name one. */
const TAB_FOR_KIND = { wedding: 'Weddings', corporate: 'Corporates', stay: 'Stays', general: 'Contact Us' };
const DATE = { name: 'date', label: 'Preferred date', type: 'date' };

/** Fields and wording per kind of booking. */
const KINDS = {
  wedding: {
    subject: 'Wedding enquiry',
    eyebrow: 'Plan your wedding',
    title: 'Tell us about the celebration',
    highlight: 'celebration',
    lead: 'Share a few details and our weddings team will call you back with venues, packages and dates.',
    phone: EVENTS_PHONE,
    fields: [
      { name: 'function', label: 'Function', type: 'select', options: ['Wedding', 'Reception', 'Engagement', 'Haldi / Mehendi / Sangeet', 'Other'] },
      { name: 'venue', label: 'Preferred venue', type: 'select', options: ['Palace Courtyard', 'Resort of Asia', 'Wavy Stay', 'Not sure yet'] },
      { ...DATE, label: 'Wedding date' },
      GUESTS,
      { name: 'stay', label: 'Rooms for guests?', type: 'select', options: ['Yes', 'No', 'Not sure yet'] },
    ],
  },
  corporate: {
    subject: 'Corporate / group enquiry',
    eyebrow: 'Request a quote',
    title: 'Plan your group day',
    highlight: 'group day',
    lead: 'Offsites, school trips and college groups — tell us the group and the date, and we will send a quote.',
    phone: EVENTS_PHONE,
    fields: [
      { name: 'organisation', label: 'Company / school / college', type: 'text' },
      { name: 'groupType', label: 'Type of group', type: 'select', options: ['Corporate offsite', 'Team outing', 'School trip', 'College group', 'Other'] },
      { ...GUESTS, label: 'Group size' },
      DATE,
      { name: 'plan', label: 'Day visit or overnight?', type: 'select', options: ['Day visit', 'Overnight stay', 'Not sure yet'] },
    ],
  },
  stay: {
    subject: 'Stay enquiry',
    eyebrow: 'Book a stay',
    title: 'Check room availability',
    highlight: 'availability',
    lead: 'Pick a property and your dates; the front desk will confirm availability and rates.',
    phone: MAIN_PHONE,
    fields: [
      { name: 'property', label: 'Property', type: 'select', options: ['Resort of Asia (Bali villas)', 'Wavy Stay', 'Palace Courtyard', 'Not sure yet'] },
      { name: 'checkIn', label: 'Check-in', type: 'date' },
      { name: 'checkOut', label: 'Check-out', type: 'date' },
      GUESTS,
      { name: 'rooms', label: 'Rooms', type: 'number', min: 1 },
    ],
  },
  park: {
    subject: 'Group booking enquiry',
    eyebrow: 'Group bookings',
    title: 'Coming as a group?',
    highlight: 'group',
    lead: 'For families, schools, colleges and offices — send your group size and date and we will help with tickets and timings.',
    phone: MAIN_PHONE,
    fields: [
      { name: 'groupType', label: 'Type of group', type: 'select', options: ['Family / friends', 'School', 'College', 'Corporate', 'Other'] },
      { ...GUESTS, label: 'Group size' },
      { ...DATE, label: 'Visit date' },
    ],
  },
  general: {
    subject: 'Website enquiry',
    eyebrow: 'Send an enquiry',
    title: 'How can we help?',
    highlight: 'help',
    lead: 'Tickets, stays, groups or anything else — leave your details and we will get back to you.',
    phone: MAIN_PHONE,
    fields: [
      { name: 'topic', label: 'Enquiry about', type: 'select', options: ['Tickets', 'Group booking', 'Stay', 'Wedding', 'Corporate / school', 'Offers', 'Other'] },
      { ...DATE, label: 'Visit date (if any)', sheet: 'Visit date' },
      GUESTS,
    ],
  },
};

const input =
  'w-full rounded-xl border border-hairline bg-paper px-4 py-3 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-[color:var(--accent)] focus:ring-4 focus:ring-[color:var(--accent-ring)]';

function Field({ field, id }) {
  const common = { id, name: field.name, required: field.required, className: input };
  return (
    <label htmlFor={id} className={`block ${field.wide ? 'sm:col-span-2' : ''}`}>
      <span className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
        {field.label}
        {field.required ? <span className="text-berry"> *</span> : null}
      </span>
      {field.type === 'select' ? (
        <select {...common} defaultValue="">
          <option value="" disabled>
            Select…
          </option>
          {field.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea {...common} rows={4} placeholder={field.placeholder} />
      ) : (
        <input
          {...common}
          type={field.type}
          min={field.min}
          inputMode={field.type === 'tel' ? 'tel' : undefined}
          pattern={field.pattern}
          title={field.hint}
          autoComplete={field.autoComplete}
          placeholder={field.placeholder}
        />
      )}
    </label>
  );
}

/**
 * @param kind    'wedding' | 'corporate' | 'stay' | 'park' | 'general'
 * @param context Shown in the enquiry, e.g. the park name ("Water Park").
 */
export function EnquirySection({ kind = 'general', context, page, accent = '#6B1E74', id = 'enquire', tone = 'alt' }) {
  const config = KINDS[kind] || KINDS.general;
  const uid = useId();
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const lastLogged = useRef('');
  const started = useRef(false);
  const subject = context ? `${config.subject} — ${context}` : config.subject;
  const tab = page || context || TAB_FOR_KIND[kind] || 'Contact Us';

  const fields = [
    { name: 'name', label: 'Your name', sheet: 'Name', type: 'text', required: true, autoComplete: 'name' },
    {
      name: 'phone',
      label: 'Mobile number',
      sheet: 'Mobile',
      type: 'tel',
      required: true,
      autoComplete: 'tel',
      pattern: '[0-9+()\\s-]{10,16}',
      hint: 'A 10-digit mobile number',
    },
    { name: 'email', label: 'Email (optional)', sheet: 'Email', type: 'email', autoComplete: 'email' },
    ...config.fields,
    { name: 'message', label: 'Anything else?', sheet: 'Message', type: 'textarea', wide: true, placeholder: 'Timings, packages, special requests…' },
  ];

  /**
   * The enquiry as [heading, value] pairs, for WhatsApp, email and the Sheet
   * alike. Headings match the Sheet's column headers.
   */
  const collect = (form) => {
    const data = new FormData(form);
    const lines = fields
      .map((f) => [f.sheet || f.label, String(data.get(f.name) || '').trim()])
      .filter(([, v]) => v);
    return { data, lines };
  };

  /**
   * Record the enquiry in the Google Sheet. sendBeacon survives the tab
   * switching to WhatsApp; the same enquiry sent twice (email, then
   * WhatsApp) is logged once.
   */
  const logToSheet = (lines, via, botcheck) => {
    const key = JSON.stringify(lines);
    if (key === lastLogged.current) return;
    lastLogged.current = key;
    // The lead, once per distinct enquiry. Only the form's type and size are
    // sent; names, numbers and messages never go to analytics.
    const size = Number((lines.find(([k]) => /guests|group size/i.test(k)) || [])[1]);
    track('generate_lead', {
      form_page: tab,
      enquiry_type: kind,
      lead_method: via.toLowerCase(),
      ...(size > 0 ? { group_size: size } : {}),
    });
    if (!ENQUIRY_SHEET_URL) return;
    const body = JSON.stringify({ page: tab, via, fields: lines, botcheck: botcheck || '' });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ENQUIRY_SHEET_URL, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return;
    } catch {}
    fetch(ENQUIRY_SHEET_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }).catch(() => {});
  };

  const sendWhatsApp = (form) => {
    if (!form.reportValidity()) return;
    const { data, lines } = collect(form);
    logToSheet(lines, 'WhatsApp', data.get('botcheck'));
    const text = [`*${subject}* (from dreamasiaworld.com)`, '', ...lines.map(([k, v]) => `${k}: ${v}`)].join('\n');
    window.open(`https://wa.me/${config.phone.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const sendEmail = async (form) => {
    const { data, lines } = collect(form);
    logToSheet(lines, 'Email', data.get('botcheck'));
    setStatus('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `${subject} — ${data.get('name')}`,
          from_name: 'Dreamasia website',
          replyto: data.get('email') || undefined,
          botcheck: data.get('botcheck') || '',
          ...Object.fromEntries(lines),
        }),
      });
      const json = await res.json().catch(() => ({}));
      setStatus(res.ok && json.success !== false ? 'sent' : 'error');
      if (res.ok) form.reset();
    } catch {
      setStatus('error');
    }
  };

  const onSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (WEB3FORMS_KEY) sendEmail(form);
    else sendWhatsApp(form);
  };

  const button =
    'inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold transition-[transform,box-shadow,background-color] duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 disabled:cursor-wait disabled:opacity-60';

  return (
    <Section id={id} tone={tone}>
      <SectionHeading eyebrow={config.eyebrow} title={config.title} highlight={config.highlight} lead={config.lead} accent={accent} />

      <form
        onSubmit={onSubmit}
        onFocus={() => {
          if (started.current) return;
          started.current = true;
          track('enquiry_start', { form_page: tab, enquiry_type: kind });
        }}
        noValidate={false}
        className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-hairline sm:p-8"
        style={{ ['--accent']: accent, ['--accent-ring']: `${accent}26` }}
      >
        {/* Honeypot: hidden from people, filled in by spam bots. */}
        <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <Field key={f.name} field={f} id={`${uid}-${f.name}`} />
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {WEB3FORMS_KEY ? (
            <>
              <button type="submit" disabled={status === 'sending'} className={`${button} text-white`} style={{ backgroundColor: accent }}>
                <IoMailOutline className="text-lg" aria-hidden="true" />
                {status === 'sending' ? 'Sending…' : 'Send enquiry'}
              </button>
              <button
                type="button"
                onClick={(e) => sendWhatsApp(e.currentTarget.form)}
                className={`${button} bg-[#25D366] text-white`}
              >
                <IoLogoWhatsapp className="text-lg" aria-hidden="true" />
                Send on WhatsApp
              </button>
            </>
          ) : (
            <button type="submit" className={`${button} bg-[#25D366] text-white`}>
              <IoLogoWhatsapp className="text-lg" aria-hidden="true" />
              Send on WhatsApp
            </button>
          )}

          <a
            href={`tel:${config.phone.href}`}
            className="inline-flex min-h-[44px] items-center gap-2 px-2 text-[15px] font-semibold text-ink-soft transition-colors duration-200 hover:text-ink"
          >
            <IoCallOutline className="text-lg" aria-hidden="true" />
            Or call {config.phone.display}
          </a>
        </div>

        <p className="mt-4 text-[13px] text-ink-muted" role="status" aria-live="polite">
          {status === 'sent' ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-jungle">
              <IoCheckmarkCircle aria-hidden="true" /> Thank you — your enquiry has been sent. We will be in touch soon.
            </span>
          ) : status === 'error' ? (
            <span className="font-semibold text-berry">
              That did not go through. Please try WhatsApp, or call {config.phone.display}.
            </span>
          ) : WEB3FORMS_KEY ? (
            'We reply within one working day.'
          ) : (
            'Opens WhatsApp with your enquiry ready to send.'
          )}
        </p>
      </form>
    </Section>
  );
}
