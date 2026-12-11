import Link from 'next/link';
import WeddingFrame from '@/components/wedding-frame';

export const metadata = { title: 'Page not found | Princess & Chijioke' };

export default function NotFound() {
  return (
    <WeddingFrame>
      <section className="not-found-page">
        <p className="wedding-kicker">PAGE NOT FOUND</p>
        <h1>
          This page has <em>wandered off.</em>
        </h1>
        <p>Check your invitation link, or head back to the wedding website.</p>
        <Link className="wedding-button" href="/">
          Back to the wedding website
        </Link>
      </section>
    </WeddingFrame>
  );
}
