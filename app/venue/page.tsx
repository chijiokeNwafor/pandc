import { Church, MapPin } from 'lucide-react';
import WeddingFrame from '@/components/wedding-frame';

export const metadata = {
  title: 'Venue | Princess & Chijioke',
  description:
    'Ceremony and reception details for Princess and Chijioke’s wedding.',
};

const ceremonyMap =
  'https://www.google.com/maps?kgmid=/g/1tf916pk&daddr=126+Okota+Rd,+Ilasamaja,+Lagos+100264,+Lagos';
const receptionMap =
  'https://www.google.com/maps/dir/?api=1&destination=6.5108384%2C3.3139438';
const ceremonyEmbed =
  'https://maps.google.com/maps?q=RCCG%20Cornerstone%20Parish%20My%20Father%27s%20House%20126%20Okota%20Road%20Lagos&output=embed';
const receptionEmbed =
  'https://maps.google.com/maps?q=Hillcrest%20Events%20Center%2C%2046%20Ago%20Palace%20Way%2C%20Lagos&output=embed';

export default function Venue() {
  return (
    <WeddingFrame active="/venue">
      <section className="venue-page">
        <header className="venue-intro">
          <p className="wedding-kicker">FRIDAY, 18 DECEMBER 2026 · LAGOS</p>
          <h1>
            The wedding <em>day.</em>
          </h1>
          <p>
            We can’t wait to celebrate with you. Find the details and directions
            for each part of the day below.
          </p>
        </header>
        <div className="venue-list">
          <article className="venue-entry">
            <div className="venue-entry-heading">
              <Church size={24} strokeWidth={1.4} />
              <p className="wedding-kicker">THE CEREMONY</p>
            </div>
            <h2>RCCG Cornerstone</h2>
            <p className="venue-name-detail">My Father’s House</p>
            <p>
              126 Okota Road, Ilasamaja,
              <br />
              Lagos 100264, Nigeria
            </p>
            <p className="venue-time">10:00 AM</p>
            <iframe
              className="venue-map"
              title="Map showing the ceremony venue at RCCG Cornerstone"
              src={ceremonyEmbed}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
            <a
              href={ceremonyMap}
              target="_blank"
              rel="noopener noreferrer"
              className="venue-map-link"
            >
              Open ceremony in Google Maps
            </a>
          </article>
          <article className="venue-entry">
            <div className="venue-entry-heading">
              <MapPin size={24} strokeWidth={1.4} />
              <p className="wedding-kicker">THE RECEPTION</p>
            </div>
            <h2>Hillcrest Events Center</h2>
            <p>
              46 Ago Palace Way, Ilasamaja,
              <br />
              Lagos 102214, Nigeria
            </p>
            <p className="venue-note">
              The reception follows the ceremony and photographs.
            </p>
            <iframe
              className="venue-map"
              title="Map showing the reception venue at Hillcrest Events Center"
              src={receptionEmbed}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
            <a
              href={receptionMap}
              target="_blank"
              rel="noopener noreferrer"
              className="venue-map-link"
            >
              Open reception in Google Maps
            </a>
          </article>
        </div>
      </section>
    </WeddingFrame>
  );
}
