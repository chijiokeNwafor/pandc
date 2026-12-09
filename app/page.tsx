import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Church, MapPin } from 'lucide-react';
import WeddingFrame from '@/components/wedding-frame';
export const metadata = { title: 'Princess & Chijioke | Our Wedding' };
export default function Home() {
  return (
    <WeddingFrame active="/">
      <section className="wedding-hero">
        <div className="hero-copy">
          <p className="wedding-kicker">THE WEDDING OF</p>
          <h1>
            Princess
            <br />
            <span className="hero-ampersand">&</span> Chijioke
          </h1>
          <p className="hero-invite">
            Together with our families, we invite you to celebrate with us.
          </p>
          <div className="hero-date">
            <span>FRIDAY</span>
            <strong>18 December 2026</strong>
            <span>LAGOS, NIGERIA</span>
          </div>
          <div className="hero-actions">
            <a className="wedding-button" href="#the-day">
              Explore the wedding day ↓
            </a>
            <a className="calendar-link" href="/wedding-ceremony.ics" download>
              Add ceremony to calendar
            </a>
          </div>
        </div>
        <div className="hero-art">
          <Image
            src="/wedding-portrait.jpg"
            width={1600}
            height={2000}
            alt="Princess and Chijioke standing together"
            sizes="(max-width: 700px) 90vw, 45vw"
            priority
          />
        </div>
      </section>
      <section className="wedding-day" id="the-day">
        <div className="day-intro">
          <p className="wedding-kicker">SAVE THE DATE</p>
          <h2>
            One beautiful day.
            <br />
            <em>A new beginning.</em>
          </h2>
          <p>Join our families for the ceremony and reception.</p>
          <Link className="venue-details-link" href="/venue">
            View venue details and directions <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="day-events">
          <article className="event-detail">
            <div className="event-icon">
              <Church size={24} strokeWidth={1.4} />
            </div>
            <div>
              <p className="wedding-kicker">THE CEREMONY · 10 AM</p>
              <h3>RCCG Cornerstone</h3>
              <p className="venue-subtitle">My Father’s House</p>
              <p>Okota, Lagos</p>
            </div>
          </article>
          <article className="event-detail">
            <div className="event-icon">
              <MapPin size={24} strokeWidth={1.4} />
            </div>
            <div>
              <p className="wedding-kicker">THE RECEPTION</p>
              <h3>Hillcrest Events Center</h3>
              <p>Okota, Lagos</p>
            </div>
          </article>
        </div>
      </section>
      <section className="wedding-colours">
        <p className="wedding-kicker">COLOURS OF THE DAY</p>
        <div>
          <span>
            <i className="swatch-mint" />
            Mint green
          </span>
          <span>
            <i className="swatch-blush" />
            Blush pink
          </span>
          <span>
            <i className="swatch-emerald" />
            Emerald green
          </span>
        </div>
        <p className="invitation-only">Strictly by invitation</p>
      </section>
      <section className="guest-faq" aria-labelledby="faq-heading">
        <p className="wedding-kicker">GOOD TO KNOW</p>
        <h2 id="faq-heading">A little help for the day.</h2>
        <div className="faq-list">
          <details>
            <summary>What are the colours of the day?</summary>
            <p>Mint green, blush pink and emerald green.</p>
          </details>
          <details>
            <summary>Do I need an invitation?</summary>
            <p>Yes, the celebration is strictly by invitation. Each invitation admits one person, so please have yours ready when you arrive.</p>
          </details>
          <details>
            <summary>Where are the ceremony and reception?</summary>
            <p>The ceremony is at RCCG Cornerstone, My Father’s House, and the reception is at Hillcrest Events Center. <Link href="/venue">Find addresses and directions</Link>.</p>
          </details>
          <details>
            <summary>Who can I contact if I have questions?</summary>
            <div className="faq-contacts">
              <p><strong>Invitation issues</strong><br />Leonard · <a href="tel:+2347036611043">+234 703 661 1043</a></p>
              <p><strong>General questions</strong><br />Ozioma · <a href="tel:+2348141746910">+234 814 174 6910</a><br />Amanda · <a href="tel:+2348066062532">+234 806 606 2532</a></p>
            </div>
          </details>
        </div>
      </section>
      <div className="home-gallery-link">
        <p>A little glimpse of our celebration.</p>
        <Link href="/gallery">
          Visit the gallery <ArrowUpRight size={17} />
        </Link>
      </div>
    </WeddingFrame>
  );
}
