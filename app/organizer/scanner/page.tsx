import { redirect } from 'next/navigation';
import Scanner from '@/components/scanner';
import { getSessionUser, signInPath } from '@/lib/session';
import { canonicalOrigin, isOrganizer } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Guest check-in | Princess & Chijioke' };

export default async function ScannerPage() {
  const user = await getSessionUser();
  if (!user) redirect(signInPath('/organizer/scanner'));
  if (!(await isOrganizer(user))) redirect('/organizer');
  // Invitations encode SITE_ORIGIN, so the scanner accepts that origin even
  // when the page is opened on a preview URL or the guest list fails to load.
  return (
    <Scanner
      invitationOrigin={canonicalOrigin()}
      signInHref={signInPath('/organizer/scanner')}
    />
  );
}
