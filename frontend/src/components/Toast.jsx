import { useEffect, useState } from 'react';

// "Saved. Undo" for 6 seconds. The status region stays mounted so screen readers announce it.
export default function Toast({ toast, onDone }) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [held, setHeld] = useState(false);

  useEffect(() => {
    setBusy(false);
    setFailure('');
    setHeld(false); // a removed toast never sends pointerleave
  }, [toast]);

  // the timer waits while the pointer or keyboard is on the message
  useEffect(() => {
    if (!toast || held || busy) return;
    const timer = setTimeout(onDone, 6000);
    return () => clearTimeout(timer);
  }, [toast, held, busy, failure, onDone]);

  async function undo() {
    setBusy(true);
    setFailure('');
    try {
      await toast.undo();
      onDone();
    } catch (error) {
      setFailure(error.message);
      setBusy(false);
    }
  }

  return (
    <div role="status">
      {toast && (
        <div
          className="toast"
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <span>{failure || toast.message}</span>
          {toast.undo && (
            <button className="link" onClick={undo} disabled={busy}>
              {busy ? 'Undoing…' : 'Undo'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
