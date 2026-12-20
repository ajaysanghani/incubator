import { Anek_Latin } from 'next/font/google';
import { SiteFooter } from '@/components/SiteFooter';

const anek = Anek_Latin({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-anek',
  display: 'swap',
});

/** Full-width sections, so this does not use SiteShell's centred column. */
export default function I2iiLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${anek.variable} i2ii flex flex-1 flex-col bg-white font-i2ii text-[1.0625rem]`}
    >
      <main id="main" className="flex-1">
        {children}
      </main>
      <div className="font-sans text-base [&>footer]:mt-0">
        <SiteFooter />
      </div>
    </div>
  );
}
