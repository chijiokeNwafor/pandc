'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import jsQR from 'jsqr';
import Link from 'next/link';
import { LoaderCircle, RefreshCw, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Guest, PublicPass } from '@/lib/model';
import { formatCheckInTime } from '@/lib/utils';

type Result = { pass: PublicPass; confirmed: boolean };
type Problem = { message: string; retryToken?: string };

const SCAN_INTERVAL_MS = 150;
/** Share of the visible square that is decoded; matches .scanner-guide in CSS. */
const GUIDE_FRACTION = 0.75;
/** Every third tick decodes the whole visible square, for off-centre codes. */
const FULL_FRAME_EVERY = 3;
const MAX_DECODE_SIZE = 960;
const AUTO_RESUME_MS = 2500;
/** A pass is ignored while it stays in view, until it has been gone this long. */
const SAME_PASS_COOLDOWN_MS = 3000;
const REQUEST_TIMEOUT_MS = 10000;
const OFFLINE_MESSAGE =
  'No connection. Check Wi-Fi or mobile data, then tap Retry check-in.';

class SignedOut extends Error {}

function subscribeOnline(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

async function request(url: string, init?: RequestInit) {
  if (!navigator.onLine) throw new TypeError('offline');
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      ...init,
      cache: 'no-store',
      signal: controller.signal,
    });
    if (response.status === 401) throw new SignedOut();
    return response;
  } finally {
    window.clearTimeout(timer);
  }
}

function isNetworkError(cause: unknown) {
  return (
    cause instanceof TypeError ||
    (cause instanceof DOMException && cause.name === 'AbortError')
  );
}

function cameraMessage(cause: unknown) {
  if (cause instanceof DOMException && cause.name === 'NotAllowedError')
    return 'Camera access is blocked. Allow camera access for this site in your browser settings, then tap Start camera.';
  if (cause instanceof DOMException && cause.name === 'NotFoundError')
    return 'No camera was found on this device.';
  return cause instanceof Error ? cause.message : 'Unable to start the camera.';
}

function describeCheckIn(iso: string) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  const time = formatCheckInTime(iso, minutes >= 12 * 60);
  if (minutes < 1) return `${time} (just now)`;
  if (minutes < 60) return `${time} (${minutes} min ago)`;
  return time;
}

/** Short beep and vibration so door staff need not watch the screen. */
function useFeedback() {
  const audio = useRef<AudioContext | null>(null);
  const unlock = useCallback(() => {
    try {
      audio.current ??= new AudioContext();
      void audio.current.resume();
    } catch {
      audio.current = null;
    }
  }, []);
  const signal = useCallback((kind: 'ok' | 'warn') => {
    navigator.vibrate?.(kind === 'ok' ? 90 : [70, 60, 70, 60, 70]);
    const context = audio.current;
    if (!context) return;
    const tones: [number, number][] =
      kind === 'ok' ? [[880, 0]] : [[330, 0], [330, 0.22]];
    for (const [frequency, offset] of tones) {
      const start = context.currentTime + offset;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.17);
    }
  }, []);
  return { unlock, signal };
}

export default function Scanner({
  invitationOrigin,
  signInHref,
}: {
  invitationOrigin: string;
  signInHref: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const busy = useRef(false);
  const lastScan = useRef<{ token: string; at: number } | null>(null);
  const resumeTimer = useRef<number | undefined>(undefined);
  const [cameraOn, setCameraOn] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [pending, setPending] = useState(false);
  const [autoResuming, setAutoResuming] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  const [signedOut, setSignedOut] = useState(false);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [guestsError, setGuestsError] = useState('');
  const [query, setQuery] = useState('');
  const { unlock, signal } = useFeedback();

  const goToSignIn = useCallback(() => {
    setSignedOut(true);
    setScanning(false);
    window.setTimeout(() => window.location.assign(signInHref), 1200);
  }, [signInHref]);

  const loadGuests = useCallback(
    () =>
      request('/api/guests')
        .then(async (response) => {
          if (!response.ok) throw new Error();
          const data = await response.json();
          setGuests(data.guests);
          setGuestsError('');
        })
        .catch((cause) => {
          if (cause instanceof SignedOut) goToSignIn();
          else setGuestsError('Could not load the guest list for search.');
        }),
    [goToSignIn],
  );

  useEffect(() => {
    void loadGuests();
  }, [loadGuests]);

  useEffect(
    () => () => {
      window.clearTimeout(resumeTimer.current);
      stream.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  const resume = useCallback(() => {
    window.clearTimeout(resumeTimer.current);
    setAutoResuming(false);
    setResult(null);
    setProblem(null);
    // Restart the cooldown so a pass still in view is not scanned again.
    if (lastScan.current) lastScan.current.at = Date.now();
    if (stream.current) setScanning(true);
  }, []);

  const pause = useCallback(() => {
    window.clearTimeout(resumeTimer.current);
    setAutoResuming(false);
    setScanning(false);
  }, []);

  const checkIn = useCallback(
    async (token: string) => {
      if (busy.current) return;
      busy.current = true;
      window.clearTimeout(resumeTimer.current);
      setAutoResuming(false);
      setPending(true);
      setScanning(false);
      setProblem(null);
      setResult(null);
      try {
        const response = await request(`/api/pass/${token}/check-in`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{}',
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok)
          throw new Error(
            response.status === 404
              ? 'This invitation is not on the guest list.'
              : data.error || 'Unable to check in this guest.',
          );
        lastScan.current = { token, at: Date.now() };
        setResult(data);
        setGuests((current) =>
          current.map((guest) =>
            guest.token === token
              ? { ...guest, checked_in_at: data.pass.checked_in_at }
              : guest,
          ),
        );
        signal(data.confirmed ? 'ok' : 'warn');
        // Successful entries move on by themselves; repeats wait for staff.
        if (data.confirmed && stream.current) {
          setAutoResuming(true);
          resumeTimer.current = window.setTimeout(resume, AUTO_RESUME_MS);
        }
      } catch (cause) {
        if (cause instanceof SignedOut) {
          goToSignIn();
          return;
        }
        signal('warn');
        setProblem(
          isNetworkError(cause)
            ? { message: OFFLINE_MESSAGE, retryToken: token }
            : {
                message:
                  cause instanceof Error && cause.message
                    ? cause.message
                    : 'Unable to check in this guest.',
              },
        );
      } finally {
        busy.current = false;
        setPending(false);
      }
    },
    [goToSignIn, resume, signal],
  );

  async function startCamera() {
    unlock();
    setProblem(null);
    setResult(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia)
        throw new Error('Camera access requires HTTPS or localhost.');
      if (!stream.current) {
        stream.current = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
      }
      if (video.current) {
        video.current.srcObject = stream.current;
        await video.current.play();
      }
      setCameraOn(true);
      setScanning(true);
    } catch (cause) {
      setProblem({ message: cameraMessage(cause) });
    }
  }

  useEffect(() => {
    if (!scanning) return;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    let tick = 0;
    const timer = window.setInterval(() => {
      const frame = video.current;
      if (!frame || !context || frame.readyState < 2 || busy.current) return;
      // The viewport shows the centred square of the frame (object-fit: cover).
      const visible = Math.min(frame.videoWidth, frame.videoHeight);
      const side = Math.round(
        tick++ % FULL_FRAME_EVERY === FULL_FRAME_EVERY - 1
          ? visible
          : visible * GUIDE_FRACTION,
      );
      if (!side) return;
      const size = Math.min(side, MAX_DECODE_SIZE);
      if (canvas.width !== size) canvas.width = canvas.height = size;
      context.drawImage(
        frame,
        (frame.videoWidth - side) / 2,
        (frame.videoHeight - side) / 2,
        side,
        side,
        0,
        0,
        size,
        size,
      );
      const pixels = context.getImageData(0, 0, size, size);
      const code = jsQR(pixels.data, size, size, {
        inversionAttempts: 'dontInvert',
      });
      if (!code) return;
      let token: string | null = null;
      try {
        const url = new URL(code.data);
        const match = url.pathname.match(/^\/pass\/([a-f0-9]{32})\/?$/);
        if (url.origin === invitationOrigin && match) token = match[1];
      } catch {
        token = null;
      }
      if (!token) {
        setScanning(false);
        signal('warn');
        setProblem({
          message: 'This QR code is not an invitation for this site.',
        });
        return;
      }
      const last = lastScan.current;
      if (
        last?.token === token &&
        Date.now() - last.at < SAME_PASS_COOLDOWN_MS
      ) {
        // The guest is still holding up the pass they just used.
        last.at = Date.now();
        return;
      }
      void checkIn(token);
    }, SCAN_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [scanning, invitationOrigin, checkIn, signal]);

  const matches = query.trim()
    ? guests
        .filter((guest) =>
          `${guest.name} ${guest.mobile}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
        )
        .slice(0, 20)
    : [];

  const primary = pending
    ? { label: 'Checking in…', onClick: undefined }
    : !cameraOn
      ? { label: 'Start camera', onClick: () => void startCamera() }
      : scanning
        ? { label: 'Pause scanning', onClick: pause }
        : autoResuming
          ? { label: 'Scan next now', onClick: resume }
          : result || problem
            ? { label: 'Scan next invitation', onClick: resume }
            : { label: 'Resume scanning', onClick: resume };

  return (
    <main className="scanner-page">
      <Link href="/organizer">← Guest list</Link>
      <h1>Guest check-in</h1>
      <p>Scan an invitation or search for a guest.</p>
      {!online && (
        <output className="scanner-banner">
          <WifiOff size={16} /> You are offline. Check-ins will not go through
          until you reconnect.
        </output>
      )}
      {signedOut && (
        <output className="scanner-banner">
          Your sign-in has expired. Taking you to sign in…
        </output>
      )}
      <div className="scanner-viewport">
        <video ref={video} className="scanner-video" playsInline muted />
        {cameraOn ? (
          <div
            className={`scanner-guide${scanning ? ' is-scanning' : ''}`}
            aria-hidden="true"
          />
        ) : (
          <p className="scanner-placeholder">
            Tap Start camera, then point it at the QR code on the invitation.
          </p>
        )}
      </div>
      {cameraOn && (
        <p className="scanner-hint">Fit the QR code inside the square.</p>
      )}
      <Button
        className="primary-action scanner-primary"
        variant={scanning ? 'outline' : 'default'}
        onClick={primary.onClick}
        disabled={pending || signedOut}
      >
        {pending && <LoaderCircle className="spin" size={16} />}
        {primary.label}
      </Button>
      {result && (
        <output
          className={`scanner-result ${result.confirmed ? 'is-confirmed' : 'is-repeat'}`}
        >
          <strong>
            {result.confirmed ? 'Entry confirmed' : 'Already checked in'}
          </strong>
          <span className="scanner-result-name">{result.pass.name}</span>
          {result.pass.checked_in_at && (
            <span className="scanner-result-time">
              {result.confirmed ? 'Checked in at ' : 'First checked in at '}
              {describeCheckIn(result.pass.checked_in_at)}
            </span>
          )}
          {autoResuming && (
            <span
              className="scanner-resume-bar"
              style={{ animationDuration: `${AUTO_RESUME_MS}ms` }}
              aria-hidden="true"
            />
          )}
        </output>
      )}
      {problem && (
        <div className="scanner-result is-problem" role="alert">
          <strong>
            {problem.retryToken ? 'Not checked in' : 'Could not scan'}
          </strong>
          <span>{problem.message}</span>
          {problem.retryToken && (
            <Button
              variant="outline"
              className="primary-action"
              onClick={() => void checkIn(problem.retryToken!)}
              disabled={pending}
            >
              <RefreshCw size={16} /> Retry check-in
            </Button>
          )}
        </div>
      )}
      <label htmlFor="guest-search">Find a guest</label>
      <input
        id="guest-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Name or phone number"
      />
      {guestsError && (
        <p className="scanner-guests-error" role="alert">
          {guestsError}{' '}
          <button onClick={() => void loadGuests()}>Try again</button>
        </p>
      )}
      {query.trim() && !matches.length && !guestsError && (
        <p>No matching guests.</p>
      )}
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
