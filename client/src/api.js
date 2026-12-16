// All calls to the backend live here, so components stay simple
const BASE = "/api";
let token = localStorage.getItem("token");
let onUnauthorized = () => {};

export const setToken = (t) => {
  token = t;
  t ? localStorage.setItem("token", t) : localStorage.removeItem("token");
};
export const hasToken = () => !!token;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

const headers = () => ({ "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) });

async function request(path, options = {}) {
  const res = await fetch(BASE + path, { ...options, headers: headers() });
  if (res.status === 401 && !path.startsWith("/auth/login")) { setToken(null); onUnauthorized(); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

const query = (params) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v !== "" && v != null && q.set(k, v));
  return q.toString();
};
const body = (method, data) => ({ method, body: JSON.stringify(data) });

// auth
export const register = (d) => request("/auth/register", body("POST", d));
export const login = (d) => request("/auth/login", body("POST", d));
export const me = () => request("/auth/me");
export const updateBudget = (monthlyBudget) => request("/auth/budget", body("PUT", { monthlyBudget }));

// expenses
export const getExpenses = (params) => request(`/expenses?${query(params)}`);
export const getSummary = () => request("/expenses/summary");
export const createExpense = (d) => request("/expenses", body("POST", d));
export const updateExpense = (id, d) => request(`/expenses/${id}`, body("PUT", d));
export const deleteExpense = (id) => request(`/expenses/${id}`, { method: "DELETE" });

// CSV download: fetch with the token, then save the response as a file
export async function downloadCsv(params) {
  const res = await fetch(`${BASE}/expenses/export?${query(params)}`, { headers: headers() });
  if (!res.ok) throw new Error("Export failed");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = "expenses.csv";
  a.click();
  URL.revokeObjectURL(url);
}
