import { browserSessionPersistence, setPersistence, signInWithEmailAndPassword } from 'firebase/auth';
import { useState, type FormEvent } from 'react';
import { APP_NAME, auth, errorCode } from '../shared/firebase';

const MESSAGES: Record<string, string> = {
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'You appear to be offline. Check your connection, then try again.',
};

export function SignIn({ notice }: { notice: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(notice);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      // Closing the tab signs an admin out.
      await setPersistence(auth, browserSessionPersistence);
      await signInWithEmailAndPassword(auth, String(form.get('email')), String(form.get('password')));
    } catch (reason) {
      // One message for every wrong detail, so it can't be used to find admin emails.
      setError(MESSAGES[errorCode(reason)] ?? 'That email and password don’t match an account.');
      setBusy(false);
    }
  };

  return (
    <main className="gate">
      <form onSubmit={signIn}>
        <h1>{APP_NAME} admin</h1>
        <label className="field">
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label className="field">
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="button" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}
