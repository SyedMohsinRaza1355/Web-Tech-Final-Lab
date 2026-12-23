import { useEffect, useRef, useState } from 'react';
import { formatMoney } from '../format.js';

// Native <dialog> gives focus trapping and Escape for free
export default function ConfirmDialog({ item, onConfirm, onClose }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  async function confirm() {
    setBusy(true);
    setFailure('');
    try {
      await onConfirm();
    } catch (error) {
      setFailure(error.message);
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <h2 id="confirm-title">Delete this entry?</h2>
      <p>
        <strong>{item.title}</strong> ({formatMoney(item.amount)}) will be removed for good.
      </p>
      {failure && <p className="field-error" role="alert">{failure}</p>}
      <div className="dialog-actions">
        <button className="button" onClick={onClose} disabled={busy} autoFocus>Keep it</button>
        <button className="button button-danger" onClick={confirm} disabled={busy}>
          {busy ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </dialog>
  );
}
