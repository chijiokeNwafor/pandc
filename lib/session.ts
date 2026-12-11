import { auth } from '@/auth';
export type SessionUser = { userId: string; email: string };
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) return null;
  return { userId: session.user.id, email: session.user.email };
}
// The site's own addresses; Auth.js hands back absolute URLs on these.
function siteOrigins() {
  return [process.env.SITE_ORIGIN, process.env.AUTH_URL].flatMap((value) => {
    try {
      return value ? [new URL(value).origin] : [];
    } catch {
      return [];
    }
  });
}
// Only same-site paths are allowed as a place to return to after sign-in.
export function safeReturnPath(value: unknown, fallback = '/organizer') {
  if (typeof value !== 'string' || !value) return fallback;
  try {
    const url = new URL(value, 'https://app.local');
    const sameSite =
      url.origin === 'https://app.local' || siteOrigins().includes(url.origin);
    if (!sameSite || url.pathname.startsWith('/signin')) return fallback;
    return `${url.pathname}${url.search}`;
  } catch {
    return fallback;
  }
}
export function signInPath(returnTo: string) {
  return `/signin?callbackUrl=${encodeURIComponent(safeReturnPath(returnTo))}`;
}
