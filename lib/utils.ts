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
