import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useState } from 'react';
import { APP_NAME, auth, errorCode } from '../shared/firebase';
import { Weave } from '../shared/Weave';

const MESSAGES: Record<string, string> = {
  'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site, then try again.',
  'auth/network-request-failed': 'You appear to be offline. Check your connection, then try again.',
  'auth/unauthorized-domain': 'Google sign-in is not set up for this web address yet.',
};
const CLOSED = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

export function SignIn() {
  const [error, setError] = useState('');

  const signIn = async () => {
    setError('');
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (reason) {
      const code = errorCode(reason);
      if (!CLOSED.includes(code)) setError(MESSAGES[code] ?? 'Google sign-in didn’t finish. Try again.');
    }
  };

  return (
    <div className="card sign-in">
      <Weave region={null} className="band" />
      <h1>{APP_NAME}</h1>
      <p>Your membership card, ready to scan from your phone.</p>
      <button className="button google" onClick={signIn}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
        </svg>
        Sign in with Google
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
