import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import SiteFooter from '@/components/layout/SiteFooter';
import SiteHeader from '@/components/layout/SiteHeader';
import './globals.css';
import '../styles/landing.css';
import '../styles/workspace.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('http://localhost:3000'),
  title: { default: 'LabLens AI | Clarity for every result', template: '%s | LabLens AI' },
  description: 'Extract, organize, and review laboratory report information with LabLens AI.',
  robots: { index: false, follow: false },
  openGraph: { images: [{ url: '/images/lab-microscope.webp', alt: 'An optical microscope on a laboratory bench' }] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${manrope.variable}`}>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
