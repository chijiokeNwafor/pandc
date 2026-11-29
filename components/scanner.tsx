'use client';

import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import Link from 'next/link';
import type { Guest, PublicPass } from '@/lib/model';

type Result = { pass: PublicPass; confirmed: boolean };

export default function Scanner() {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const busy = useRef(false);
  const [scanning, setScanning] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [guests, setGuests] = useState<Guest[]>([]);
  const [invitationOrigin, setInvitationOrigin] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetch('/api/guests', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load the guest list.');
        const data = await response.json();
        setGuests(data.guests);
        setInvitationOrigin(data.origin);
      })
      .catch((cause: Error) => setError(cause.message));
    return () => stream.current?.getTracks().forEach((track) => track.stop());
  }, []);

  async function checkIn(token: string) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setScanning(false);
    setError('');
    setResult(null);
    try {
      const response = await fetch(`/api/pass/${token}/check-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || 'Unable to check in this guest.');
      setResult(data);
      setGuests((current) =>
        current.map((guest) =>
          guest.token === token
            ? { ...guest, checked_in_at: data.pass.checked_in_at }
            : guest,
        ),
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Unable to check in this guest.',
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  async function startCamera() {
    setError('');
    setResult(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia)
        throw new Error('Camera access requires HTTPS or localhost.');
      if (!stream.current) {
        stream.current = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
      }
      if (video.current) {
        video.current.srcObject = stream.current;
        await video.current.play();
      }
      setScanning(true);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Unable to start the camera.',
      );
    }
  }

  useEffect(() => {
    if (!scanning) return;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const timer = window.setInterval(() => {
      const frame = video.current;
      if (!frame || !context || frame.readyState < 2 || busy.current) return;
      canvas.width = frame.videoWidth;
      canvas.height = frame.videoHeight;
      context.drawImage(frame, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(pixels.data, pixels.width, pixels.height);
      if (!code) return;
      try {
        const url = new URL(code.data);
        const match = url.pathname.match(/^\/pass\/([a-f0-9]{32})\/?$/);
        if (url.origin !== invitationOrigin || !match) throw new Error();
        void checkIn(match[1]);
      } catch {
        setScanning(false);
        setError('This QR code is not an invitation for this site.');
      }
    }, 300);
    return () => window.clearInterval(timer);
  }, [scanning, invitationOrigin]);

  const matches = query.trim()
    ? guests
        .filter((guest) =>
          `${guest.name} ${guest.mobile}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
        )
        .slice(0, 20)
    : [];

  return (
    <main className="scanner-page">
      <Link href="/organizer">← Guest list</Link>
      <h1>Guest check-in</h1>
      <p>Scan an invitation or search for a guest.</p>
      <video ref={video} className="scanner-video" playsInline muted />
      <button
        className="primary-action"
        onClick={() => void startCamera()}
        disabled={scanning || pending}
      >
        {pending
          ? 'Checking in…'
          : scanning
            ? 'Scanning…'
            : result || error
              ? 'Scan next invitation'
              : 'Start camera'}
      </button>
      {result && (
        <output className="scanner-result">
          <strong>
            {result.confirmed ? 'Entry confirmed' : 'Already checked in'}
          </strong>
          <p>{result.pass.name}</p>
        </output>
      )}
      {error && <p role="alert">{error}</p>}
      <label htmlFor="guest-search">Find a guest</label>
      <input
        id="guest-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Name or phone number"
      />
      {query.trim() && !matches.length && <p>No matching guests.</p>}
      {matches.map((guest) => (
        <div className="scanner-guest" key={guest.token}>
          <span>
            {guest.name}
            {guest.checked_in_at ? ' · Already checked in' : ''}
          </span>
          <button disabled={pending} onClick={() => void checkIn(guest.token)}>
            Check in
          </button>
        </div>
      ))}
    </main>
  );
}
