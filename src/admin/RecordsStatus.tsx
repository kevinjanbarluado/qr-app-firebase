import type { RecordsState } from './useRecords';

const time = new Intl.DateTimeFormat('en-PH', { timeStyle: 'short' });

export function RecordsStatus({ state: { records, status, refresh } }: { state: RecordsState }) {
  return (
    <p className="status" role="status">
      {status === 'loading' ? 'Loading records…' : status === 'failed' ? 'Records didn’t load.' : `Loaded at ${time.format(records!.loadedAt)}.`}{' '}
      {status !== 'loading' && (
        <button className="link" onClick={refresh}>
          {status === 'failed' ? 'Try again' : 'Refresh'}
        </button>
      )}
    </p>
  );
}
