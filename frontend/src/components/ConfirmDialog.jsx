import { useState } from 'react';
import { formatMoney } from '../format.js';
import Modal from './Modal.jsx';

export default function ConfirmDialog({ item, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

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
    <Modal label="Delete this entry?" onClose={() => !busy && onClose()}>
      <h2>Delete this entry?</h2>
      <p>
        <strong>{item.title}</strong> ({formatMoney(item.amount)}) will be deleted. You can undo it for a few seconds afterwards.
      </p>
      {failure && <p className="field-error" role="alert">{failure}</p>}
      <div className="dialog-actions">
        <button className="button" onClick={onClose} disabled={busy} data-autofocus>Keep it</button>
        <button className="button button-danger" onClick={confirm} disabled={busy}>
          {busy ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}
