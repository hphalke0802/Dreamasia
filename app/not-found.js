import Link from 'next/link';
import { publicAsset } from '@/lib/publicAsset';
import { TrackNotFound } from '@/app/_ui/Tracking';

export const metadata = { title: 'Page not found | Dream Asia World', robots: { index: false, follow: true }, alternates: { canonical: null } };

const LINKS = [
  ['Home', '/'],
  ['Water Park', '/WaterPark'],
  ['Adventure Park', '/AdventurePark'],
  ['Amusement Park', '/AmusementPark'],
  ['Resort of Asia', '/Hotels'],
  ['Contact Us', '/Footer/Components/ContactUs'],
];

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-5 py-16 text-center">
      <TrackNotFound />
      <img src={publicAsset('/Assets/webp/dreamasia-logo.webp')} alt="Dream Asia World" width={660} height={297} className="h-auto w-[170px]" />
      <h1 className="u-display mt-8 text-[36px] leading-tight text-ink sm:text-[52px]">We can&rsquo;t find that page</h1>
      <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink-soft">The address may have changed. Try one of these instead.</p>
      <nav aria-label="Main pages" className="mt-8 flex max-w-xl flex-wrap justify-center gap-3">
        {LINKS.map(([label, href]) => (
          <Link key={href} href={href} className="inline-flex min-h-[44px] items-center rounded-full bg-grape px-5 text-[15px] font-semibold text-white hover:bg-grape-deep">
            {label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
