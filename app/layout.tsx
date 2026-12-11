import type { Metadata } from 'next';
import { Geist, Gelasio } from 'next/font/google';
import './globals.css';
const geist = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
// Gelasio is drawn to Georgia's metrics, so headings keep the same size and
// line breaks, but now render identically on Android, iPhone and desktop.
const gelasio = Gelasio({
  variable: '--font-gelasio',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  fallback: ['Georgia', 'serif'],
  adjustFontFallback: false,
});
export const metadata: Metadata = {
  title: 'Princess & Chijioke | Our Wedding',
  description:
    'Join Princess and Chijioke as they celebrate their wedding on 18 December 2026 in Lagos.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // Font variables live on <html> so :root tokens like --font-serif resolve.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${gelasio.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
