import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, TYPES, validate } from '../validate.js';
import { today } from '../format.js';

const blank = () => ({ title: '', amount: '', category: '', date: today(), type: 'Expense' });

// The same form adds and edits. App gives it a new key per record, so state starts pre-filled.
export default function ExpenseForm({ editing, onSave, onCancel }) {
  const [values, setValues] = useState(() =>
    editing
      ? { title: editing.title, amount: String(editing.amount), category: editing.category, date: editing.date, type: editing.type }
      : blank(),
  );
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    formRef.current.scrollIntoView({ block: 'nearest' });
    formRef.current.elements.title.focus({ preventScroll: true });
  }, [editing]);

  const set = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((v) => ({ ...v, [e.target.name]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const found = validate(values);
    setErrors(found);
    setFailure('');
    const first = Object.keys(found)[0];
    if (first) return form.elements[first].focus();

    setSaving(true);
    try {
      await onSave({ ...values, title: values.title.trim(), amount: Number(values.amount) });
      // keep type, category and date: people often enter several entries in a row
      setValues((v) => ({ ...v, title: '', amount: '' }));
    } catch (error) {
      setFailure(error.message);
    } finally {
      setSaving(false);
    }
  }

  const field = (name, label, control) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {control({
        id: name,
        name,
        value: values[name],
        onChange: set,
        'aria-invalid': Boolean(errors[name]),
        'aria-describedby': errors[name] ? `${name}-error` : undefined,
      })}
      {errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>}
    </div>
  );

  return (
    <form className="voucher" ref={formRef} onSubmit={submit} noValidate aria-labelledby="form-title">
      <h2 id="form-title">{editing ? 'Edit entry' : 'Add an entry'}</h2>
      <fieldset className="switch">
        <legend className="sr-only">Type</legend>
        {TYPES.map((type) => (
          <label key={type}>
            <input type="radio" name="type" value={type} checked={values.type === type} onChange={set} />
            <span>{type}</span>
          </label>
        ))}
      </fieldset>
      {field('title', 'Title', (p) => <input {...p} maxLength={100} autoComplete="off" />)}
      {field('amount', 'Amount (Rs)', (p) => <input {...p} inputMode="decimal" autoComplete="off" />)}
      {field('category', 'Category', (p) => (
        <select {...p}>
          <option value="">Choose one</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      ))}
      {field('date', 'Date', (p) => <input {...p} type="date" min="1970-01-01" max="2100-12-31" />)}
      {failure && <p className="field-error" role="alert">{failure}</p>}
      <button className="button button-primary" disabled={saving}>
        {saving ? 'Saving…' : editing ? 'Save changes' : 'Add entry'}
      </button>
      {editing && <button type="button" className="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
