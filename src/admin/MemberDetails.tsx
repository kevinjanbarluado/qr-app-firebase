import { ageOn } from '../shared/age';
import { Photo } from '../shared/Photo';
import { GENDERS, type Member } from '../shared/profile';
import { regionName } from '../shared/regions';
import { Weave } from '../shared/Weave';

const longDate = new Intl.DateTimeFormat('en-PH', { dateStyle: 'long' });

export function MemberDetails({ member }: { member: Member }) {
  const age = ageOn(member.dob, new Date());
  const rows = [
    ['Age', age === null ? 'Not set' : `${age} (born ${longDate.format(new Date(`${member.dob}T00:00`))})`],
    ['Gender', GENDERS.find(({ code }) => code === member.gender)?.label ?? 'Not set'],
    ['Phone', member.phone],
    ['Email', member.email],
    ['Address', member.address],
    ['Joined', member.createdAt ? longDate.format(member.createdAt) : 'Not recorded'],
  ];

  return (
    <article className="details">
      <Weave region={member.region} className="band" />
      <header>
        <Photo member={member} />
        <div>
          <h2>{[member.firstName, member.middleName, member.lastName].filter(Boolean).join(' ')}</h2>
          <p>{member.region ? regionName(member.region) : 'Region not set'}</p>
        </div>
      </header>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || 'Not set'}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
