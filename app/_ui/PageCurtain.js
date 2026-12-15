'use client';

/**
 * Page curtain: switching pages drops a grape curtain carrying the name of
 * the page being opened, holds it while the new page loads, then lifts it
 * once the new page's hero has painted. The live server answers slowly
 * (about a second per page), and before this a click looked like nothing
 * was happening.
 *
 * It also preloads every main page in the background once the current one
 * has finished loading, so most switches are near-instant after the first.
 *
 * Wiring: in-site <a> links are picked up automatically (capture-phase click,
 * so it runs before next/link). Code that navigates with buttons calls
 * `navigate(path)` instead of router.push. Not used on the first page load,
 * so it never delays the first paint.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { publicAsset } from '@/lib/publicAsset';

const PAGES = {
  '/': 'Home',
  '/WaterPark': 'Water Park',
  '/AdventurePark': 'Adventure Park',
  '/AmusementPark': 'Amusement Park',
  '/Hotels': 'Resort of Asia',
  '/Weddings': 'Weddings',
  '/Corporates': 'Corporates',
  '/Offers': 'Offers',
  '/Footer/Components/AboutUs': 'About Us',
  '/Footer/Components/ContactUs': 'Contact Us',
  '/Footer/Components/PrivacyPolicy': 'Privacy Policy',
  '/Footer/Components/Refund': 'Refund Policy',
  '/Footer/Components/Booking': 'Booking Terms',
  '/LostItemsReport': 'Lost & Found',
};

/** Preloaded after the first page settles, most-visited first. */
const PRELOAD = ['/', '/WaterPark', '/AdventurePark', '/AmusementPark', '/Hotels', '/Weddings', '/Corporates', '/Offers', '/Footer/Components/ContactUs', '/Footer/Components/AboutUs'];

const EVENT = 'dreamasia:navigate';
const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || process.env.BASE_PATH || '').replace(/\/+$/, '');
const COVER_MS = 420; // curtain drop, matches the CSS transition
const MIN_HOLD_MS = 350; // keep the name readable even on an instant switch
const MAX_WAIT_MS = 2500; // stop waiting for the hero image after this
const GIVE_UP_MS = 12000; // lift anyway if the route never arrives

/** Strip the base path and trailing slash so routes compare cleanly. */
const clean = (path) => {
  let p = path || '/';
  if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length) || '/';
  p = p.replace(/\/+$/, '');
  return p || '/';
};

const nameFor = (path) => PAGES[clean(path)] || 'Dreamasia';

/** A URL as a router.push target: the base path is added back by Next. */
const routeOf = (url) => `${clean(url.pathname)}${url.pathname.endsWith('/') && clean(url.pathname) !== '/' ? '/' : ''}${url.search}${url.hash}`;

/** Navigate with the curtain from code (buttons, menus). */
export function navigate(href) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: href }));
}

/** Resolve once the new page's hero image has painted, or after MAX_WAIT_MS. */
function heroReady() {
  return new Promise((resolve) => {
    const done = () => requestAnimationFrame(() => requestAnimationFrame(resolve));
    const img = document.querySelector('main img[fetchpriority="high"], img[fetchpriority="high"]');
    if (!img || img.complete) return done();
    const timer = setTimeout(done, MAX_WAIT_MS);
    const finish = () => {
      clearTimeout(timer);
      done();
    };
    img.addEventListener('load', finish, { once: true });
    img.addEventListener('error', finish, { once: true });
  });
}

export default function PageCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState('idle'); // idle | closing | covered | opening
  const [label, setLabel] = useState('');
  const pending = useRef(null); // { path, startedAt }
  const timers = useRef([]);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const go = useCallback(
    (href) => {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        window.location.href = href;
        return;
      }
      const target = clean(url.pathname);
      if (target === clean(window.location.pathname)) {
        // Same page: just follow the hash, no curtain.
        router.push(routeOf(url));
        return;
      }
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        router.push(routeOf(url));
        return;
      }

      clearTimers();
      pending.current = { path: target, startedAt: performance.now() };
      setLabel(nameFor(target));
      setPhase('closing');
      // Start loading right away; the curtain finishes dropping meanwhile.
      router.push(routeOf(url));
      later(() => setPhase((p) => (p === 'closing' ? 'covered' : p)), COVER_MS);
      later(() => {
        pending.current = null;
        setPhase('opening');
        later(() => setPhase('idle'), 500);
      }, GIVE_UP_MS);
    },
    [router]
  );

  // The new route has rendered: wait for its hero, then lift.
  useEffect(() => {
    const p = pending.current;
    if (!p || clean(pathname) !== p.path) return;
    let cancelled = false;
    (async () => {
      await heroReady();
      const elapsed = performance.now() - p.startedAt;
      const wait = Math.max(0, COVER_MS + MIN_HOLD_MS - elapsed);
      later(() => {
        if (cancelled) return;
        pending.current = null;
        clearTimers();
        setPhase('opening');
        later(() => setPhase('idle'), 500);
      }, wait);
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // In-site links: capture phase, so this runs before next/link's handler.
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a || a.hasAttribute('download')) return;
      if (a.target && a.target !== '_self') return;
      const raw = a.getAttribute('href') || '';
      if (raw.startsWith('#') || /^(mailto|tel|sms|whatsapp):/i.test(raw)) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (/\.[a-z0-9]+$/i.test(url.pathname)) return; // a file, not a page
      if (clean(url.pathname) === clean(window.location.pathname)) return; // hash on this page
      e.preventDefault();
      go(url.href);
    };
    const onNavigate = (e) => go(e.detail);
    document.addEventListener('click', onClick, true);
    window.addEventListener(EVENT, onNavigate);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener(EVENT, onNavigate);
    };
  }, [go]);

  // Preload the main pages once this one has loaded and the browser is idle.
  useEffect(() => {
    const conn = navigator.connection;
    if (conn && (conn.saveData || /(^|-)2g/.test(conn.effectiveType || ''))) return;
    let idle;
    const start = () => {
      const run = () => PRELOAD.forEach((path) => router.prefetch(path));
      idle = 'requestIdleCallback' in window ? window.requestIdleCallback(run, { timeout: 4000 }) : setTimeout(run, 2000);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (idle && 'cancelIdleCallback' in window) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, [router]);

  useEffect(() => () => clearTimers(), []);

  if (phase === 'idle') return null;

  const down = phase === 'closing' || phase === 'covered';

  return (
    <div
      className={`u-curtain ${down ? 'is-down' : 'is-up'}`}
      role="status"
      aria-live="polite"
      aria-label={`Opening ${label}`}
    >
      <div className="u-curtain__inner">
        <img src={publicAsset('/Assets/webp/dreamasia-logo.webp')} alt="" width={180} height={90} className="u-curtain__logo" />
        <p className="u-curtain__eyebrow">Now opening</p>
        <p className="u-curtain__title">{label}</p>
        <span className="u-curtain__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}
