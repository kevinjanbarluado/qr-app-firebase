import { useCallback, useEffect, useState } from 'react';
import type { Member } from '../shared/profile';
import type { Scan } from './stats';
import { loadRecords, type Admin } from './store';

export type Records = { members: Member[]; scans: Scan[]; loadedAt: Date };

/** Loads once per visit, since every load is billed per record. */
export function useRecords(admin: Admin) {
  const [records, setRecords] = useState<Records>();
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  const load = useCallback(
    () =>
      loadRecords(admin).then(
        (loaded) => {
          setRecords({ ...loaded, loadedAt: new Date() });
          setStatus('ready');
        },
        (error) => {
          console.error(error);
          setStatus('failed');
        },
      ),
    [admin],
  );

  useEffect(() => {
    load();
  }, [load]);

  const refresh = () => {
    setStatus('loading');
    load();
  };
  const addScan = (scan: Scan) => setRecords((current) => current && { ...current, scans: [...current.scans, scan] });

  return { records, status, refresh, addScan };
}

export type RecordsState = ReturnType<typeof useRecords>;
