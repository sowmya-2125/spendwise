import { useState } from "react";
import { money } from "../format.js";

export default function BudgetBar({ summary, onSave }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const { budget, thisMonth } = summary;
  const pct = budget > 0 ? (thisMonth / budget) * 100 : 0;
  const state = pct >= 100 ? "over" : pct >= 80 ? "warn" : "ok";

  const save = async (e) => {
    e.preventDefault();
    const n = Number(value);
    if (value === "" || Number.isNaN(n) || n < 0) return setError("Enter a budget of 0 or more.");
    try { await onSave(n); setValue(""); setError(""); } catch (err) { setError(err.message); }
  };

  return (
    <div className="budget">
      <div className="budget-head">
        <strong>Monthly budget</strong>
        <span>{budget > 0 ? `${money(thisMonth)} of ${money(budget)}` : `Spent this month: ${money(thisMonth)}`}</span>
      </div>
      {budget > 0 && (
        <>
          <div className={`meter ${state}`}><i style={{ width: `${Math.min(pct, 100)}%` }} /></div>
          {state === "over" && <p className="alert over">You are {money(thisMonth - budget)} over this month's budget.</p>}
          {state === "warn" && <p className="alert warn">You have used {Math.round(pct)}% of this month's budget.</p>}
        </>
      )}
      <form className="inline" onSubmit={save}>
        <input type="number" min="0" placeholder={budget > 0 ? "Change budget (₹)" : "Set a monthly budget (₹)"} value={value} onChange={(e) => setValue(e.target.value)} />
        <button>Save budget</button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
