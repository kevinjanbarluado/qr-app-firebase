import type { User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { isComplete, type Member } from '../shared/profile';
import { useUser } from '../shared/useUser';
import { MemberCard } from './MemberCard';
import { ProfileForm } from './ProfileForm';
import { SignIn } from './SignIn';
import { clearOldCodes, loadProfile } from './store';

export function App() {
  const user = useUser();
  useEffect(clearOldCodes, []);

  if (user === undefined) return <p className="loading">Loading…</p>;
  return <main>{user ? <Home key={user.uid} user={user} /> : <SignIn />}</main>;
}

function Home({ user }: { user: User }) {
  const [member, setMember] = useState<Member | null>();
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = useCallback(() => {
    loadProfile(user.uid).then(
      (profile) => {
        setMember(profile);
        setFailed(false);
        setEditing(false);
      },
      () => setFailed(true),
    );
  }, [user.uid]);

  useEffect(load, [load]);

  if (failed) {
    return (
      <div className="sheet">
        <h1>Your profile didn’t load</h1>
        <p>Check your connection, then try again.</p>
        <button className="button" onClick={load}>
          Try again
        </button>
      </div>
    );
  }
  if (member === undefined) return <p className="loading">Loading your card…</p>;
  if (!member || !isComplete(member) || editing) {
    return <ProfileForm user={user} member={member} onSaved={load} onCancel={editing ? () => setEditing(false) : undefined} />;
  }
  return <MemberCard member={member} onEdit={() => setEditing(true)} />;
}
