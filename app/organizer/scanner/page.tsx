import { redirect } from 'next/navigation';
import Scanner from '@/components/scanner';
import { getSessionUser, signInPath } from '@/lib/session';
import { isOrganizer } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Guest check-in | Princess & Chijioke' };

export default async function ScannerPage() {
  const user = await getSessionUser();
  if (!user) redirect(signInPath('/organizer/scanner'));
  if (!(await isOrganizer(user))) redirect('/organizer');
  return <Scanner />;
}
