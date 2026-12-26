import "./globals.css";
import { publicAsset } from '@/lib/publicAsset';
import { Poppins, Fredoka } from "next/font/google";
import Script from "next/script"; // ✅ import Script
import { SITE_URL } from "./_data/park";
import { HOME_PAGE, pageMetadata, siteSchema } from "./_data/seo";
import JsonLd from "./_ui/JsonLd";
import PageCurtain from "./_ui/PageCurtain";
import Tracking from "./_ui/Tracking";

const poppins = Poppins({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-poppins",
});

// Rounded display face for headings — exposed as a variable so globals.css
// can reference it from --font-display.
const fredoka = Fredoka({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fredoka",
});

/**
 * Google Tag Manager container. Add Google Analytics, Microsoft Clarity and
 * any later tags inside GTM, not here. The Meta Pixel below is loaded by the
 * site itself, so do not add it in GTM as well: visits would count twice.
 */
const GTM_ID = "GTM-MVM9SS8H";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  // maximumScale/userScalable removed: blocking pinch-zoom fails WCAG 1.4.4 and
  // is flagged by Lighthouse mobile usability, which the brief asks us to pass.
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMetadata(HOME_PAGE),
  // Inner pages supply their full title; the template leaves them as they are.
  title: { default: HOME_PAGE.title, template: "%s" },
  applicationName: "Dream Asia World",
  category: "travel",
  // Google Search Console ownership. Keep it: removing it un-verifies the site.
  verification: { google: "wVZQooKsKkNqtn_xbpNUhDBdJlrxWPE0PFVct_toDpQ" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  icons: {
    icon: publicAsset("/Assets/dreamasia-logo-square.png"),
    apple: publicAsset("/Assets/dreamasia-logo-square.png"),
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fredoka.variable} ${poppins.variable}`}>
      <body className={poppins.className}>
        {/* Google Tag Manager for browsers without JavaScript */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            title="Google Tag Manager"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-sun focus:px-5 focus:py-3 focus:font-semibold focus:text-grape-deep"
        >
          Skip to content
        </a>
        {/* Entity data for search and AI engines: brand, legal name, location,
            contact and opening hours, tying the attractions to one organisation. */}
        <JsonLd data={siteSchema()} />

        {children}

        {/* Curtain with the next page's name while it loads. */}
        <PageCurtain />

        {/* Google Tag Manager */}
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>

        {/* Meta Pixel. The fbq queue and PageView are set up as soon as the
            page is interactive, so GTM's event tags (Lead, Contact, ...)
            never fire before fbq exists; the library itself still loads when
            the page is idle, then sends everything queued. */}
        <Script id="facebook-pixel" strategy="afterInteractive">
          {`
            !function(f){if(f.fbq)return;var n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];}(window);
            fbq('init', '1533953145456302');
            fbq('track', 'PageView');
          `}
        </Script>
        <Script id="facebook-pixel-library" src="https://connect.facebook.net/en_US/fbevents.js" strategy="lazyOnload" />

        {/* Named tracking events for GTM: bookings, calls, WhatsApp, forms. */}
        <Tracking />

        {/* ✅ Fallback for no-JS browsers */}
        <noscript>
          <img
            height="1"
            width="1"
            alt=""
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1533953145456302&ev=PageView&noscript=1"
          />
        </noscript>
      </body>
    </html>
  );
}
