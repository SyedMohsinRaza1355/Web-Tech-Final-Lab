import { useEffect, useId, useState } from 'react';
import { CATEGORIES, TYPES, parseAmount, validate } from '../validate.js';
import { formatMoney, today } from '../format.js';

const DRAFT = 'mera-wallet-draft';
// id is the entry's unique key: made when the form opens and reused on every retry
const blank = () => ({ id: crypto.randomUUID(), title: '', amount: '', category: '', date: '', type: 'Expense' });

// A half-typed new entry survives closing the sheet or reloading the tab
function readDraft() {
  try {
    return { ...blank(), ...JSON.parse(sessionStorage.getItem(DRAFT)) };
  } catch {
    return blank();
  }
}

export default function ExpenseForm({ editing, history = [], autoFocus, onSave, onCancel }) {
  const [values, setValues] = useState(() =>
    editing
      ? { title: editing.title, amount: String(editing.amount), category: editing.category, date: editing.date, type: editing.type }
      : readDraft(),
  );
  // two forms can be on screen (add and edit), so every id is prefixed
  const uid = useId();
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) sessionStorage.setItem(DRAFT, JSON.stringify(values));
  }, [editing, values]);

  const set = (e) => {
    const { name, value } = e.target;
    setValues((v) => {
      const next = { ...v, [name]: value };
      // picking a past title fills in the category it was filed under
      if (name === 'title' && !next.category) next.category = history.find((i) => i.title === value)?.category ?? '';
      return next;
    });
    setErrors((v) => ({ ...v, [name]: undefined }));
  };

  // an untouched date stays empty, so it is always the current day even after midnight
  const date = values.date || today();
  const amount = parseAmount(values.amount);

  async function submit(e) {
    e.preventDefault();
    if (saving) return;
    const form = e.currentTarget;
    const found = validate({ ...values, date });
    setErrors(found);
    setFailure('');
    const first = ['amount', 'category', 'title', 'date'].find((name) => found[name]);
    if (first) return form.querySelector(`[name="${first}"]`).focus();

    setSaving(true);
    try {
      await onSave({ ...values, date, title: values.title.trim(), amount });
      // keep type, category and date: people often enter several entries in a row
      if (!editing) setValues((v) => ({ ...v, id: crypto.randomUUID(), title: '', amount: '' }));
    } catch (error) {
      setFailure(`${error.message} What you typed is still here.`);
    } finally {
      setSaving(false);
    }
  }

  const field = (name, label, props) => (
    <div className="field">
      <label htmlFor={uid + name}>{label}</label>
      <input
        id={uid + name}
        name={name}
        value={values[name]}
        onChange={set}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${uid}${name}-error` : undefined}
        {...props}
      />
      {errors[name] && <p className="field-error" id={`${uid}${name}-error`}>{errors[name]}</p>}
    </div>
  );

  const noun = values.type.toLowerCase();

  return (
    <form className="voucher" onSubmit={submit} noValidate aria-labelledby={`${uid}heading`}>
      <h2 id={`${uid}heading`}>{editing ? 'Edit entry' : `Add ${noun}`}</h2>
      {field('amount', 'Amount (Rs)', { inputMode: 'decimal', autoComplete: 'off', 'data-autofocus': autoFocus })}
      {values.amount.includes('+') && !Number.isNaN(amount) && <p className="hint">= {formatMoney(amount)}</p>}
      <fieldset className="cats" data-invalid={errors.category ? true : undefined}>
        <legend>Category</legend>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <label key={c}>
              <input type="radio" name="category" value={c} checked={values.category === c} onChange={set} />
              <span>{c}</span>
            </label>
          ))}
        </div>
        {errors.category && <p className="field-error">{errors.category}</p>}
      </fieldset>
      {field('title', 'Title', { maxLength: 100, autoComplete: 'off', list: `${uid}titles` })}
      <datalist id={`${uid}titles`}>
        {[...new Set(history.map((i) => i.title))].slice(0, 50).map((t) => <option key={t} value={t} />)}
      </datalist>
      <fieldset className="switch">
        <legend className="sr-only">Type</legend>
        {TYPES.map((type) => (
          <label key={type}>
            <input type="radio" name="type" value={type} checked={values.type === type} onChange={set} />
            <span>{type}</span>
          </label>
        ))}
      </fieldset>
      {field('date', 'Date', { type: 'date', min: '1970-01-01', max: '2100-12-31', value: date })}
      {failure && <p className="field-error" role="alert">{failure}</p>}
      <button className="button button-primary" disabled={saving}>
        {saving ? 'Saving…' : editing ? 'Save changes' : `Add ${noun}`}
      </button>
      {onCancel && <button type="button" className="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
