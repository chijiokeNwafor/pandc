'use client';

import { useEffect, useState } from 'react';

const ceremonyTime = Date.parse('2026-12-18T10:00:00+01:00');
const dayEnd = Date.parse('2026-12-19T00:00:00+01:00');
const labels = ['Days', 'Hours', 'Minutes', 'Seconds'];

// One odometer digit: when it changes, the old digit rolls up and out while
// the new one rolls up into place. Digits that don't change stay still.
function RollingDigit({ digit }: { digit: string }) {
  const [shown, setShown] = useState(digit);
  const [previous, setPrevious] = useState<string | null>(null);
  // Keep the digit being replaced, using React's "previous value" pattern.
  if (digit !== shown) {
    setPrevious(shown);
    setShown(digit);
  }
  return (
    <span className="rolling-digit">
      {previous !== null && (
        <span key={`out-${shown}`} className="rolling-digit-out">
          {previous}
        </span>
      )}
      <span key={`in-${shown}`} className="rolling-digit-in">
        {shown}
      </span>
    </span>
  );
}

function CountdownUnit({ label, value }: { label: string; value: number | null }) {
  const [shown, setShown] = useState(value);
  const [turns, setTurns] = useState(0);
  // Count how often the value has turned over, to replay the card's pulse.
  if (value !== shown) {
    if (shown !== null) setTurns((count) => count + 1);
    setShown(value);
  }
  const text = value === null ? '—' : String(value).padStart(2, '0');
  // Seconds change constantly, so only days, hours and minutes pulse.
  const pulses = label !== 'Seconds' && turns > 0;
  return (
    <div className="countdown-unit" data-reveal>
      {pulses && (
        <span key={turns} className="countdown-unit-pulse" aria-hidden="true" />
      )}
      <strong aria-hidden="true">
        {Array.from(text).map((digit, index) => (
          <RollingDigit key={index} digit={digit} />
        ))}
      </strong>
      {value !== null && <span className="sr-only">{value} </span>}
      <span className="countdown-unit-label">{label}</span>
    </div>
  );
}

export default function WeddingCountdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const seconds =
    now === null ? null : Math.max(0, Math.floor((ceremonyTime - now) / 1000));
  const values =
    seconds === null
      ? [null, null, null, null]
      : [
          Math.floor(seconds / 86400),
          Math.floor(seconds / 3600) % 24,
          Math.floor(seconds / 60) % 60,
          seconds % 60,
        ];

  return (
    <section className="wedding-countdown" aria-labelledby="countdown-heading">
      <div className="countdown-intro" data-reveal>
        <p className="wedding-kicker">THE COUNTDOWN IS ON</p>
        <h2 id="countdown-heading">
          Counting down to <em>forever.</em>
        </h2>
        <p>Friday, 18 December 2026 · 10:00 AM · Lagos</p>
      </div>
      {now !== null && now >= ceremonyTime ? (
        <p className="countdown-message">
          {now < dayEnd
            ? 'Our wedding day is here!'
            : 'Thank you for celebrating with us.'}
        </p>
      ) : (
        <div
          className="countdown-units"
          aria-label={
            seconds === null
              ? 'Countdown to the ceremony'
              : `${values[0]} days, ${values[1]} hours and ${values[2]} minutes until the ceremony`
          }
        >
          {labels.map((label, index) => (
            <CountdownUnit key={label} label={label} value={values[index]} />
          ))}
        </div>
      )}
    </section>
  );
}
