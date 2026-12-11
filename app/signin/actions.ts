'use server';
import { AuthError } from 'next-auth';
import { signIn, signOut } from '@/auth';
import { safeReturnPath } from '@/lib/session';

export type SignInState = { error: string; email: string } | null;

const text = (value: FormDataEntryValue | null) =>
  typeof value === 'string' ? value : '';

export async function signInWithPassword(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = text(formData.get('email'));
  try {
    await signIn('credentials', {
      email,
      password: text(formData.get('password')),
      redirectTo: safeReturnPath(formData.get('returnTo')),
    });
  } catch (error) {
    if (error instanceof AuthError)
      return {
        email,
        error:
          error.type === 'CredentialsSignin'
            ? 'That email and password don’t match the organizer account. Please try again.'
            : 'Sign-in is unavailable right now. Please try again shortly.',
      };
    // A successful sign-in throws Next's redirect, which must propagate.
    throw error;
  }
  return null;
}

export async function signOutOrganizer() {
  await signOut({ redirectTo: '/' });
}
