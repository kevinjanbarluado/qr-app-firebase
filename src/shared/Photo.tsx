import { useState } from 'react';
import { fullName, trustedPhoto, type Member } from './profile';

export function Photo({ member }: { member: Member }) {
  const [failed, setFailed] = useState(false);
  const url = trustedPhoto(member.photo);
  const initials = `${member.firstName.charAt(0)}${member.lastName.charAt(0)}`.toUpperCase();

  return url && !failed ? (
    <img className="photo" src={url} alt={`Photo of ${fullName(member)}`} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
  ) : (
    <span className="photo" aria-hidden="true">
      {initials}
    </span>
  );
}
