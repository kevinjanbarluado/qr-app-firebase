import { signOut, type User } from 'firebase/auth';
import { useState, type FormEvent } from 'react';
import { auth, errorCode } from '../shared/firebase';
import { GENDERS, trustedPhoto, type Gender, type Member } from '../shared/profile';
import { REGIONS, type RegionCode } from '../shared/regions';
import { saveProfile } from './store';

type Props = { user: User; member: Member | null; onSaved: () => void; onCancel?: () => void };

const localToday = () => new Date().toLocaleDateString('en-CA');

export function ProfileForm({ user, member, onSaved, onCancel }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [givenName = '', ...otherNames] = user.displayName?.split(' ') ?? [];

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? '').trim();
    setSaving(true);
    setError('');
    try {
      await saveProfile(
        user.uid,
        {
          firstName: value('firstName'),
          middleName: value('middleName'),
          lastName: value('lastName'),
          email: user.email ?? '',
          phone: value('phone'),
          address: value('address'),
          dob: value('dob'),
          photo: trustedPhoto(user.photoURL),
          gender: (value('gender') || null) as Gender | null,
          region: value('region') as RegionCode,
        },
        member === null,
      );
      onSaved();
    } catch (reason) {
      setError(
        errorCode(reason) === 'permission-denied'
          ? 'These details weren’t accepted. Check that every required field is filled in, then save again.'
          : 'Your details weren’t saved. Check your connection, then save again.',
      );
      setSaving(false);
    }
  };

  return (
    <form className="sheet" onSubmit={save}>
      <h1>{onCancel ? 'Edit your details' : 'Set up your card'}</h1>
      <p className="muted">Admins can see these details when they look you up or scan your code. The code itself holds only a member number.</p>

      <label className="field">
        First name
        <input name="firstName" defaultValue={member?.firstName || givenName} autoComplete="given-name" maxLength={80} pattern=".*\S.*" required />
      </label>
      <label className="field">
        Middle name (optional)
        <input name="middleName" defaultValue={member?.middleName} autoComplete="additional-name" maxLength={80} />
      </label>
      <label className="field">
        Last name
        <input name="lastName" defaultValue={member?.lastName || otherNames.join(' ')} autoComplete="family-name" maxLength={80} pattern=".*\S.*" required />
      </label>
      <label className="field">
        Date of birth
        <input name="dob" type="date" defaultValue={member?.dob ?? ''} autoComplete="bday" min="1900-01-01" max={localToday()} required />
      </label>
      <label className="field">
        Region
        <select name="region" defaultValue={member?.region ?? ''} required>
          <option value="" disabled>
            Choose your region
          </option>
          {REGIONS.map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Gender (optional)
        <select name="gender" defaultValue={member?.gender ?? ''}>
          <option value="">Prefer not to say</option>
          {GENDERS.map(({ code, label }) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Phone number
        <input name="phone" type="tel" defaultValue={member?.phone} autoComplete="tel" maxLength={30} pattern=".*\S.*" required />
      </label>
      <label className="field">
        Address
        <textarea name="address" rows={2} defaultValue={member?.address} autoComplete="street-address" maxLength={300} required />
      </label>
      <p className="muted">Signed in as {user.email}</p>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button className="button" disabled={saving}>
          {saving ? 'Saving…' : 'Save details'}
        </button>
        <button type="button" className="button quiet" onClick={onCancel ?? (() => signOut(auth))}>
          {onCancel ? 'Cancel' : 'Sign out'}
        </button>
      </div>
    </form>
  );
}
