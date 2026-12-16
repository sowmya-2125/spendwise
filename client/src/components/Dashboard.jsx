import { useCallback, useEffect, useState } from "react";
import * as api from "../api.js";
import { money } from "../format.js";
import ExpenseForm, { CATEGORIES } from "./ExpenseForm.jsx";
import ExpenseList from "./ExpenseList.jsx";
import BudgetBar from "./BudgetBar.jsx";
import MonthlyChart from "./MonthlyChart.jsx";

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0, totalAmount: 0 });
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ search: "", category: "", from: "", to: "" });
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Wait 300ms after typing stops before searching
  useEffect(() => {
    const t = setTimeout(() => {
      setFilters((f) => (f.search === searchInput.trim() ? f : { ...f, search: searchInput.trim() }));
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const setFilter = (key, value) => { setFilters((f) => ({ ...f, [key]: value })); setPage(1); };
  const clearFilters = () => { setFilters({ search: "", category: "", from: "", to: "" }); setSearchInput(""); setPage(1); };
  const hasFilters = Object.values(filters).some(Boolean);

  const loadList = useCallback(async () => {
    try {
      const r = await api.getExpenses({ ...filters, page });
      setExpenses(r.expenses);
      setMeta(r);
      if (r.page !== page) setPage(r.page); // server clamps page (e.g. after deleting the last item)
      setError("");
    } catch (err) {
      setError("Could not load expenses: " + err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  const loadSummary = useCallback(async () => {
    try { setSummary(await api.getSummary()); } catch (err) { setError("Could not load summary: " + err.message); }
  }, []);

  useEffect(() => { loadList(); }, [loadList]);
  useEffect(() => { loadSummary(); }, [loadSummary]);

  const refresh = () => Promise.all([loadList(), loadSummary()]);

  const save = async (data) => {
    if (editing) await api.updateExpense(editing._id, data);
    else await api.createExpense(data);
    setEditing(null);
    await refresh();
  };

  const remove = async (x) => {
    if (!window.confirm(`Delete "${x.title}"?`)) return;
    try {
      await api.deleteExpense(x._id);
      if (editing?._id === x._id) setEditing(null);
      await refresh();
    } catch (err) { setError(err.message); }
  };

  const exportCsv = async () => {
    try { await api.downloadCsv(filters); } catch (err) { setError(err.message); }
  };

  const saveBudget = async (n) => { await api.updateBudget(n); await loadSummary(); };

  return (
    <div className="layout">
      <ExpenseForm editing={editing} onSave={save} onCancel={() => setEditing(null)} />

      <div className="stack">
        {summary && (
          <section className="panel">
            <BudgetBar summary={summary} onSave={saveBudget} />
            <h3>Last 6 months</h3>
            <MonthlyChart data={summary.monthly} />
            {summary.byCategory.length > 0 && (
              <div className="bars" aria-label="Spending by category">
                {summary.byCategory.map((c) => (
                  <div key={c._id} className="bar" title={`${c._id}: ${money(c.total)}`}>
                    <span>{c._id}</span>
                    <div><i style={{ width: `${(c.total / summary.total) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="panel">
          <div className="filters">
            <input type="search" placeholder="Search title or note" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} aria-label="Search" />
            <select value={filters.category} onChange={(e) => setFilter("category", e.target.value)} aria-label="Category">
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <label>From<input type="date" value={filters.from} onChange={(e) => setFilter("from", e.target.value)} /></label>
            <label>To<input type="date" value={filters.to} onChange={(e) => setFilter("to", e.target.value)} /></label>
          </div>

          <div className="toolbar">
            <div>
              <span className="label">{hasFilters ? "Total for current filters" : "Total of all expenses"} ({meta.total})</span>
              <div className="total">{money(meta.totalAmount)}</div>
            </div>
            <div className="actions">
              {hasFilters && <button onClick={clearFilters}>Clear filters</button>}
              <button onClick={exportCsv} disabled={meta.total === 0}>Export CSV</button>
            </div>
          </div>

          {error && <p className="error" role="alert">{error}</p>}
          {loading ? <p className="empty">Loading...</p>
            : meta.total === 0 && hasFilters ? <p className="empty">No expenses match these filters.</p>
            : <ExpenseList expenses={expenses} onEdit={setEditing} onDelete={remove} />}

          {meta.pages > 1 && (
            <div className="pager">
              <button disabled={meta.page <= 1} onClick={() => setPage(meta.page - 1)}>Previous</button>
              <span>Page {meta.page} of {meta.pages}</span>
              <button disabled={meta.page >= meta.pages} onClick={() => setPage(meta.page + 1)}>Next</button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
