import QrScanner from 'qr-scanner';
import { useEffect, useRef, useState } from 'react';
import { errorCode } from '../shared/firebase';
import type { Member } from '../shared/profile';
import { memberIdFromQr } from '../shared/qr';
import { regionName } from '../shared/regions';
import { MemberDetails } from './MemberDetails';
import type { Scan as ScanRecord } from './stats';
import { findMember, recordScan, type Admin } from './store';

type View = { step: 'idle' | 'scanning' | 'looking' } | { step: 'found'; member: Member; warning: string } | { step: 'error'; message: string };

export function Scan({ admin, onScan }: { admin: Admin; onScan: (scan: ScanRecord) => void }) {
  const [view, setView] = useState<View>({ step: 'idle' });

  const lookUp = async (text: string) => {
    const id = memberIdFromQr(text);
    if (!id) return setView({ step: 'error', message: 'That isn’t a member code.' });
    setView({ step: 'looking' });

    let member: Member | null;
    try {
      member = await findMember(id);
    } catch (reason) {
      const outside = errorCode(reason) === 'permission-denied' && admin.region;
      return setView({
        step: 'error',
        message: outside
          ? `No member in ${regionName(admin.region)} has that code. A main admin can look them up.`
          : 'The member couldn’t be loaded. Check your connection, then scan again.',
      });
    }
    if (!member) return setView({ step: 'error', message: 'No member has that code.' });

    setView({ step: 'found', member, warning: '' });
    try {
      onScan(await recordScan(member));
    } catch {
      setView({ step: 'found', member, warning: 'This scan wasn’t recorded, so it won’t appear in analytics.' });
    }
  };

  return (
    <div className="scan">
      <section>
        <h1>Scan a member code</h1>
        <div className="viewfinder">
          {view.step === 'scanning' ? (
            <Camera onRead={lookUp} onError={(message) => setView({ step: 'error', message })} />
          ) : (
            <button className="button" onClick={() => setView({ step: 'scanning' })} disabled={view.step === 'looking'}>
              {view.step === 'idle' ? 'Start camera' : 'Scan another'}
            </button>
          )}
        </div>
        {view.step === 'scanning' && (
          <button className="link" onClick={() => setView({ step: 'idle' })}>
            Stop camera
          </button>
        )}
      </section>
      <section aria-live="polite">
        {view.step === 'found' ? (
          <>
            {view.warning && <p className="error">{view.warning}</p>}
            <MemberDetails member={view.member} />
          </>
        ) : view.step === 'error' ? (
          <p className="error">{view.message}</p>
        ) : (
          <p className="muted">{view.step === 'looking' ? 'Looking up the member…' : 'The member’s details appear here after a scan.'}</p>
        )}
      </section>
    </div>
  );
}

function Camera({ onRead, onError }: { onRead: (text: string) => void; onError: (message: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const handlers = useRef({ onRead, onError });

  useEffect(() => {
    let done = false;
    const scanner = new QrScanner(
      video.current!,
      ({ data }) => {
        if (done) return;
        done = true;
        handlers.current.onRead(data);
      },
      { preferredCamera: 'environment', highlightScanRegion: true, returnDetailedScanResult: true },
    );
    scanner.start().catch(() => {
      if (!done) handlers.current.onError('The camera didn’t start. Allow camera access for this site, then try again.');
    });
    return () => {
      done = true;
      scanner.destroy();
    };
  }, []);

  return <video ref={video} muted playsInline aria-label="Camera view" />;
}
