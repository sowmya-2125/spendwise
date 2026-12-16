// Integration tests. Start the server first (npm run dev), then run: npm test
const test = require("node:test");
const assert = require("node:assert");

const BASE = process.env.API_URL || "http://localhost:5000/api";
const email = `test${Date.now()}@example.com`;
let token, id;

const call = (path, method = "GET", body, auth = true) =>
  fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(auth && token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body && JSON.stringify(body),
  });

test("register creates a user and returns a token (201)", async () => {
  const res = await call("/auth/register", "POST", { name: "Tester", email, password: "secret123" }, false);
  assert.strictEqual(res.status, 201);
  token = (await res.json()).token;
  assert.ok(token);
});
test("duplicate email is rejected (409)", async () => {
  const res = await call("/auth/register", "POST", { name: "Tester", email, password: "secret123" }, false);
  assert.strictEqual(res.status, 409);
});
test("short password is rejected (400)", async () => {
  const res = await call("/auth/register", "POST", { name: "A", email: "a@b.com", password: "123" }, false);
  assert.strictEqual(res.status, 400);
});
test("wrong password is rejected (401)", async () => {
  const res = await call("/auth/login", "POST", { email, password: "wrongpass" }, false);
  assert.strictEqual(res.status, 401);
});
test("login works (200)", async () => {
  const res = await call("/auth/login", "POST", { email, password: "secret123" }, false);
  assert.strictEqual(res.status, 200);
});
test("expenses without a token are blocked (401)", async () => {
  assert.strictEqual((await call("/expenses", "GET", undefined, false)).status, 401);
});
test("creates a valid expense (201)", async () => {
  const res = await call("/expenses", "POST", { title: "Test lunch", amount: 120, category: "Food", note: "biryani" });
  assert.strictEqual(res.status, 201);
  id = (await res.json())._id;
});
test("rejects negative amount (400)", async () => {
  assert.strictEqual((await call("/expenses", "POST", { title: "Bad", amount: -5 })).status, 400);
});
test("rejects invalid category (400)", async () => {
  assert.strictEqual((await call("/expenses", "POST", { title: "X", amount: 10, category: "Nope" })).status, 400);
});
test("list is paginated and has totals", async () => {
  const data = await (await call("/expenses?page=1&limit=5")).json();
  assert.ok(Array.isArray(data.expenses));
  assert.ok(data.total >= 1 && data.pages >= 1 && data.totalAmount >= 120);
});
test("search finds by title or note", async () => {
  const data = await (await call("/expenses?search=biryani")).json();
  assert.strictEqual(data.total, 1);
});
test("date range filter excludes old results", async () => {
  const data = await (await call("/expenses?from=2099-01-01")).json();
  assert.strictEqual(data.total, 0);
});
test("summary returns 6 months of data", async () => {
  const data = await (await call("/expenses/summary")).json();
  assert.strictEqual(data.monthly.length, 6);
  assert.ok(data.total >= 120);
});
test("budget can be set (200) but not negative (400)", async () => {
  assert.strictEqual((await call("/auth/budget", "PUT", { monthlyBudget: 5000 })).status, 200);
  assert.strictEqual((await call("/auth/budget", "PUT", { monthlyBudget: -1 })).status, 400);
});
test("CSV export works", async () => {
  const res = await call("/expenses/export");
  assert.strictEqual(res.status, 200);
  assert.ok((await res.text()).startsWith("Date,Title,Category,Amount,Note"));
});
test("updates an expense (200)", async () => {
  const res = await call(`/expenses/${id}`, "PUT", { title: "Updated", amount: 99, category: "Bills" });
  assert.strictEqual(res.status, 200);
  assert.strictEqual((await res.json()).title, "Updated");
});
test("invalid id returns 400, unknown id returns 404", async () => {
  assert.strictEqual((await call("/expenses/123", "DELETE")).status, 400);
  assert.strictEqual((await call("/expenses/64b7f0f0f0f0f0f0f0f0f0f0", "DELETE")).status, 404);
});
test("deletes an expense (200)", async () => {
  assert.strictEqual((await call(`/expenses/${id}`, "DELETE")).status, 200);
});
