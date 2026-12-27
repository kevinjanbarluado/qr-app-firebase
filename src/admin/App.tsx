import { signOut } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router';
import { APP_NAME, auth } from '../shared/firebase';
import { regionName } from '../shared/regions';
import { useUser } from '../shared/useUser';
import { Weave } from '../shared/Weave';
import { Analytics } from './Analytics';
import { Members } from './Members';
import { Scan } from './Scan';
import { SignIn } from './SignIn';
import { loadAdmin, type Admin } from './store';
import { useRecords } from './useRecords';

export function App() {
  const user = useUser();
  const [admin, setAdmin] = useState<Admin>();
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!user) return;
    let current = true;
    loadAdmin(user.uid)
      .catch(() => undefined)
      .then((found) => {
        if (!current) return;
        if (found) {
          setNotice('');
          setAdmin(found);
          return;
        }
        setNotice(
          found === null
            ? 'This account doesn’t have admin access. Ask a main admin to add it.'
            : 'Your access couldn’t be checked. Check your connection, then sign in again.',
        );
        signOut(auth);
      });
    return () => {
      current = false;
      setAdmin(undefined);
    };
  }, [user]);

  if (user === undefined || (user && !admin)) return <p className="loading">Loading…</p>;
  if (!user || !admin) return <SignIn notice={notice} />;
  return (
    <BrowserRouter>
      <Workspace admin={admin} />
    </BrowserRouter>
  );
}

function Workspace({ admin }: { admin: Admin }) {
  const state = useRecords(admin);

  return (
    <>
      <header className="topbar">
        <strong>{APP_NAME}</strong>
        <nav>
          <NavLink to="/" end>
            Scan
          </NavLink>
          <NavLink to="/members">Members</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
        </nav>
        <span className="scope">
          {admin.region && <Weave region={admin.region} className="swatch" />}
          {admin.region ? regionName(admin.region) : 'All regions'}
        </span>
        <button className="link" onClick={() => signOut(auth)}>
          Sign out
        </button>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Scan admin={admin} onScan={state.addScan} />} />
          <Route path="/members" element={<Members admin={admin} state={state} />} />
          <Route path="/analytics" element={<Analytics admin={admin} state={state} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
