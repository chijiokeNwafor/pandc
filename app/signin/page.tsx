import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import SignInForm from '@/components/signin-form';
import { getSessionUser, safeReturnPath } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Organizer sign in | Princess & Chijioke',
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const returnTo = safeReturnPath(params.callbackUrl);
  if (await getSessionUser()) redirect(returnTo);
  const error = typeof params.error === 'string' ? params.error : '';
  return (
    <main className="pass-page">
      <header className="pass-header">
        <Link href="/" className="monogram" aria-label="Princess and Chijioke, home">
          P<span>&</span>C
        </Link>
        <p>PRINCESS & CHIJIOKE</p>
        <span>18 December 2026 · Lagos</span>
      </header>
      <section className="pass-card signin-card" aria-labelledby="signin-heading">
        <div className="pass-card-top">
          <span className="eyebrow">ORGANIZER SIGN IN</span>
          <ShieldCheck size={18} aria-hidden="true" />
        </div>
        <div className="pass-state">
          <h1 id="signin-heading">Welcome back.</h1>
          <p>Sign in to manage the guest list and check guests in at the reception.</p>
        </div>
        <SignInForm
          returnTo={returnTo}
          initialError={
            !error
              ? ''
              : error === 'CredentialsSignin'
                ? 'That email and password don’t match the organizer account. Please try again.'
                : 'Sign-in is unavailable right now. Please try again shortly.'
          }
        />
      </section>
      <footer className="pass-footer">
        <Link href="/">Back to the wedding website</Link>
      </footer>
    </main>
  );
}
