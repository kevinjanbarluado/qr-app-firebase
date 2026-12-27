import { signOut } from 'firebase/auth';
import { useMemo } from 'react';
import { APP_NAME, auth } from '../shared/firebase';
import { Photo } from '../shared/Photo';
import { fullName, type Member } from '../shared/profile';
import { qrImage, qrPath } from '../shared/qr';
import { regionName } from '../shared/regions';
import { Weave } from '../shared/Weave';

const monthYear = new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric' });

async function download(id: string) {
  const link = document.createElement('a');
  link.href = await qrImage(id);
  link.download = 'member-qr.png';
  link.click();
}

export function MemberCard({ member, onEdit }: { member: Member; onEdit: () => void }) {
  const { size, path } = useMemo(() => qrPath(member.id), [member.id]);

  return (
    <>
      <article className="card">
        <Weave region={member.region} className="band" />
        <p className="issuer">{APP_NAME}</p>
        <div className="holder">
          <Photo member={member} />
          <div>
            <h1>{fullName(member)}</h1>
            {member.region ? (
              <p>{regionName(member.region)}</p>
            ) : (
              <button className="link" onClick={onEdit}>
                Add your region
              </button>
            )}
          </div>
        </div>
        <svg className="qr" viewBox={`-2 -2 ${size + 4} ${size + 4}`} role="img" aria-label="Your member QR code" shapeRendering="crispEdges">
          <path d={path} />
        </svg>
        {member.createdAt && <p className="since">Member since {monthYear.format(member.createdAt)}</p>}
      </article>
      <div className="actions">
        <button className="button" onClick={() => download(member.id)}>
          Download QR code
        </button>
        <button className="button quiet" onClick={onEdit}>
          Edit details
        </button>
        <button className="button quiet" onClick={() => signOut(auth)}>
          Sign out
        </button>
      </div>
    </>
  );
}
