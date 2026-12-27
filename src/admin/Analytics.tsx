import { useMemo, useState } from 'react';
import { BarTable, Columns } from './charts';
import { Filters } from './Filters';
import { RecordsStatus } from './RecordsStatus';
import { Select } from './Select';
import { countByAge, countByGender, countByRegion, countOverTime, filterMembers, filterScans, NO_FILTERS, PERIODS, type Period } from './stats';
import type { Admin } from './store';
import type { RecordsState } from './useRecords';

export function Analytics({ admin, state }: { admin: Admin; state: RecordsState }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [period, setPeriod] = useState<Period>('12m');
  const { records } = state;

  const stats = useMemo(() => {
    if (!records) return null;
    const today = new Date();
    const members = filterMembers(records.members, filters, today);
    const scans = filterScans(records.scans, records.members, filters, today);
    return {
      total: members.length,
      signUps: countOverTime(members.flatMap(({ createdAt }) => createdAt ?? []), period, today),
      scans: countOverTime(scans.map(({ scannedAt }) => scannedAt), period, today),
      regions: countByRegion(members),
      ages: countByAge(members, today),
      genders: countByGender(members),
    };
  }, [records, filters, period]);

  return (
    <>
      <div className="heading">
        <h1>Analytics</h1>
        <RecordsStatus state={state} />
      </div>
      <div className="filters">
        <Filters values={filters} onChange={setFilters} showRegion={!admin.region} />
        <Select label="Activity over the last" value={period} options={PERIODS} onChange={setPeriod} />
      </div>

      {stats && (
        <div className="charts">
          <Columns title="Sign-ups" unit="sign-up" buckets={stats.signUps} />
          <Columns title="Scans" unit="scan" buckets={stats.scans} />
          {!admin.region && <BarTable title="Members by region" total={stats.total} rows={stats.regions} />}
          <div className="stack">
            <BarTable title="Members by age" total={stats.total} rows={stats.ages} />
            <BarTable title="Members by gender" total={stats.total} rows={stats.genders} />
          </div>
        </div>
      )}
    </>
  );
}
