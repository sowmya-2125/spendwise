import { useEffect, useState } from "react";

export const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Other"];
const today = () => new Date().toISOString().slice(0, 10);
const empty = { title: "", amount: "", category: "Food", date: today(), note: "" };

export default function ExpenseForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // When "Edit" is clicked, fill the form with that expense
  useEffect(() => {
    setError("");
    setForm(editing ? { ...editing, date: editing.date.slice(0, 10), note: editing.note || "" } : empty);
  }, [editing]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Enter a title.");
    if (!(Number(form.amount) > 0)) return setError("Amount must be greater than 0.");
    setSaving(true);
    try {
      await onSave({ ...form, amount: Number(form.amount) });
      setForm(empty);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel form" onSubmit={submit}>
      <h2>{editing ? "Edit expense" : "Add expense"}</h2>
      <label>Title<input name="title" value={form.title} onChange={change} maxLength={100} placeholder="Lunch at canteen" /></label>
      <div className="row">
        <label>Amount (₹)<input name="amount" type="number" step="0.01" min="0" value={form.amount} onChange={change} /></label>
        <label>Date<input name="date" type="date" value={form.date} onChange={change} /></label>
      </div>
      <label>Category
        <select name="category" value={form.category} onChange={change}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Note (optional)<textarea name="note" rows="2" value={form.note} onChange={change} maxLength={300} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button className="primary" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Add expense"}</button>
        {editing && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
