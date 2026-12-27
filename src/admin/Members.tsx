import { useMemo, useRef, useState } from 'react';
import { ageOn } from '../shared/age';
import { fullName, type Member } from '../shared/profile';
import { regionName } from '../shared/regions';
import { Weave } from '../shared/Weave';
import { Filters } from './Filters';
import { MemberDetails } from './MemberDetails';
import { RecordsStatus } from './RecordsStatus';
import { filterMembers, NO_FILTERS } from './stats';
import type { Admin } from './store';
import type { RecordsState } from './useRecords';

const PAGE = 50;
const shortDate = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' });

export function Members({ admin, state }: { admin: Admin; state: RecordsState }) {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [shown, setShown] = useState(PAGE);
  const [selected, setSelected] = useState<Member>();
  const dialog = useRef<HTMLDialogElement>(null);
  const members = state.records?.members;

  const found = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    return filterMembers(members ?? [], filters, new Date())
      .filter((member) => {
        const text = `${member.firstName} ${member.middleName} ${member.lastName} ${member.email} ${member.phone}`.toLowerCase();
        return words.every((word) => text.includes(word));
      })
      .sort((a, b) => a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName));
  }, [members, filters, search]);

  const open = (member: Member) => {
    setSelected(member);
    dialog.current?.showModal();
  };

  return (
    <>
      <div className="heading">
        <h1>Members</h1>
        <RecordsStatus state={state} />
      </div>
      <div className="filters">
        <label className="field search">
          Search
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, email or phone" />
        </label>
        <Filters values={filters} onChange={setFilters} showRegion={!admin.region} />
      </div>

      {members && (
        <>
          <p className="muted">
            {found.length.toLocaleString()} of {members.length.toLocaleString()} members
          </p>
          {found.length > 0 && (
            <div className="table-wrap">
              <table className="members">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Region</th>
                    <th scope="col">Age</th>
                    <th scope="col">Phone</th>
                    <th scope="col">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {found.slice(0, shown).map((member) => (
                    <tr key={member.id}>
                      <td>
                        <button className="link" onClick={() => open(member)}>
                          {fullName(member)}
                        </button>
                      </td>
                      <td>
                        <Weave region={member.region} className="swatch" />
                        {regionName(member.region)}
                      </td>
                      <td>{ageOn(member.dob, new Date()) ?? 'Not set'}</td>
                      <td>{member.phone}</td>
                      <td>{member.createdAt ? shortDate.format(member.createdAt) : 'Not recorded'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {found.length > shown && (
            <button className="button quiet" onClick={() => setShown(shown + PAGE)}>
              Show more
            </button>
          )}
        </>
      )}

      <dialog ref={dialog} aria-label="Member details" onClose={() => setSelected(undefined)}>
        {selected && <MemberDetails member={selected} />}
        <form method="dialog">
          <button className="button">Close</button>
        </form>
      </dialog>
    </>
  );
}
