import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Church, Heart, MapPin } from 'lucide-react';
import WeddingFrame from '@/components/wedding-frame';
import WeddingCountdown from '@/components/wedding-countdown';
export const metadata = { title: 'Princess & Chijioke | Our Wedding' };
export default function Home() {
  return (
    <WeddingFrame active="/">
      <aside className="invitation-notice" aria-labelledby="invitation-notice-label">
        <p className="invitation-notice-label" id="invitation-notice-label">
          A little note for our guests
        </p>
        <p className="invitation-notice-message">
          We can’t wait to celebrate with you. Please bring your invitation, as
          it admits one{' '}
          {/* Keeps the heart on the same line as the last word. */}
          <span className="invitation-notice-end">
            guest.
            <Heart
              className="invitation-notice-heart"
              size={14}
              fill="currentColor"
              strokeWidth={0}
              aria-hidden="true"
            />
          </span>
        </p>
      </aside>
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
            <Link className="wedding-button" href="/venue">
              Venue Information <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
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
      <WeddingCountdown />
      <section className="wedding-day" id="the-day">
        <div className="day-intro" data-reveal>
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
          <article className="event-detail" data-reveal>
            <div className="event-icon">
              <Church size={24} strokeWidth={1.4} />
            </div>
            <div>
              <p className="wedding-kicker">THE CEREMONY · 10:00 AM</p>
              <h3>RCCG Cornerstone</h3>
              <p className="venue-subtitle">My Father’s House</p>
              <p>Okota, Lagos</p>
            </div>
          </article>
          <article className="event-detail" data-reveal>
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
          <span data-reveal>
            <i className="swatch-mint" />
            Mint green
          </span>
          <span data-reveal>
            <i className="swatch-blush" />
            Blush pink
          </span>
          <span data-reveal>
            <i className="swatch-emerald" />
            Emerald green
          </span>
        </div>
      </section>
      <section className="home-gallery-preview" aria-labelledby="preview-heading">
        <div className="home-gallery-heading" data-reveal>
          <div>
            <p className="wedding-kicker">OUR STORY IN PICTURES</p>
            <h2 id="preview-heading">A glimpse of us.</h2>
            <p>A few moments we hold close, as we look forward to celebrating with you.</p>
            <p className="wedding-hashtag">
              Share your moments with <strong>#CJFoundHisPrincess</strong>
            </p>
          </div>
          <Link href="/gallery">Explore the gallery <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <Link className="home-gallery-photos" data-reveal href="/gallery" aria-label="Explore Princess and Chijioke’s photo gallery">
          <Image src="/gallery/01-our-portrait.jpg" width={1280} height={1600} alt="Princess and Chijioke standing together" sizes="(max-width: 700px) 42vw, 25vw" />
          <Image src="/gallery/04-princess-and-Chijioke.jpg" width={1280} height={1600} alt="A portrait of Princess and Chijioke" sizes="(max-width: 700px) 42vw, 25vw" />
          <Image src="/gallery/05-a-moment-together.jpg" width={1280} height={1600} alt="Princess and Chijioke in traditional attire" sizes="(max-width: 700px) 42vw, 25vw" />
        </Link>
      </section>
      <section className="guest-faq" aria-labelledby="faq-heading" data-reveal>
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
            <summary>Where should I park my car?</summary>
            <p>We’re confirming the parking arrangements and will share the details here soon.</p>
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
    </WeddingFrame>
  );
}
