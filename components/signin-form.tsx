'use client';

import { useActionState } from 'react';
import { AlertCircle, LoaderCircle } from 'lucide-react';
import { signInWithPassword, type SignInState } from '@/app/signin/actions';

export default function SignInForm({
  returnTo,
  initialError,
}: {
  returnTo: string;
  initialError: string;
}) {
  const [state, action, pending] = useActionState<SignInState, FormData>(
    signInWithPassword,
    initialError ? { error: initialError, email: '' } : null,
  );
  return (
    <form className="signin-form" action={action}>
      <input type="hidden" name="returnTo" value={returnTo} />
      {state?.error && (
        <p className="signin-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          {state.error}
        </p>
      )}
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state?.email}
          required
        />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <button className="signin-button" type="submit" disabled={pending}>
        {pending && <LoaderCircle className="spin" size={16} aria-hidden="true" />}
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
