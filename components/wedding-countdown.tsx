'use client';

import { useEffect, useState } from 'react';

const ceremonyTime = Date.parse('2026-12-18T10:00:00+01:00');
const dayEnd = Date.parse('2026-12-19T00:00:00+01:00');

export default function WeddingCountdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const seconds = now === null ? null : Math.max(0, Math.floor((ceremonyTime - now) / 1000));
  const units = seconds === null ? null : [
    { label: 'Days', value: Math.floor(seconds / 86400) },
    { label: 'Hours', value: Math.floor(seconds / 3600) % 24 },
    { label: 'Minutes', value: Math.floor(seconds / 60) % 60 },
    { label: 'Seconds', value: seconds % 60 },
  ];

  return (
    <section className="wedding-countdown" aria-labelledby="countdown-heading">
      <div className="countdown-intro">
        <p className="wedding-kicker">THE COUNTDOWN IS ON</p>
        <h2 id="countdown-heading">Counting down to <em>forever.</em></h2>
        <p>18 December 2026 · 10:00 AM · Lagos</p>
      </div>
      {now !== null && now >= ceremonyTime ? (
        <p className="countdown-message">{now < dayEnd ? 'Our wedding day is here!' : 'Thank you for celebrating with us.'}</p>
      ) : (
        <div className="countdown-units" aria-label={units ? `${units[0].value} days, ${units[1].value} hours and ${units[2].value} minutes until the ceremony` : 'Countdown to the ceremony'}>
          {(units ?? ['Days', 'Hours', 'Minutes', 'Seconds'].map((label) => ({ label, value: null }))).map(({ label, value }) => (
            <div className="countdown-unit" key={label}>
              <strong>{value === null ? '—' : String(value).padStart(2, '0')}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
