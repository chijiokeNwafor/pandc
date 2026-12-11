import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formats a check-in timestamp in the wedding's time zone (Lagos). */
export function formatCheckInTime(iso: string, withDate = true) {
  return new Date(iso).toLocaleString('en-GB', {
    timeZone: 'Africa/Lagos',
    ...(withDate
      ? { dateStyle: 'medium', timeStyle: 'short' }
      : { timeStyle: 'short' }),
  } as Intl.DateTimeFormatOptions);
}

// Shows phone numbers the way the site prints them (+234 703 661 1043).
// Anything that isn't a recognisable Nigerian or US number is left as typed.
export function formatPhone(raw: string) {
  const value = raw.trim();
  if (!/^\+?[\d\s().-]+$/.test(value)) return value;
  const digits = value.replace(/\D/g, '');
  const group = (country: string, rest: string) =>
    `+${country} ${rest.slice(0, 3)} ${rest.slice(3, 6)} ${rest.slice(6)}`;
  if (/^234[789]\d{9}$/.test(digits)) return group('234', digits.slice(3));
  if (/^0[789]\d{9}$/.test(digits)) return group('234', digits.slice(1));
  if (/^1\d{10}$/.test(digits)) return group('1', digits.slice(1));
  return value;
}
