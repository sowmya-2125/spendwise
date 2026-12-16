const mongoose = require("mongoose");
const Expense = require("../models/Expense");

const httpError = (message, status = 400) => Object.assign(new Error(message), { status });
const checkId = (id) => { if (!mongoose.Types.ObjectId.isValid(id)) throw httpError("Invalid expense ID"); };
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // so users can't inject regex

// Builds the MongoDB filter from ?category=&search=&from=&to= . Always scoped to the logged-in user.
const buildFilter = (req) => {
  const { category, search, from, to } = req.query;
  const filter = { user: req.user._id };
  if (typeof category === "string" && category) filter.category = category;
  if (typeof search === "string" && search.trim()) {
    const re = new RegExp(escapeRe(search.trim()), "i");
    filter.$or = [{ title: re }, { note: re }];
  }
  const range = {};
  if (from) { const d = new Date(from); if (isNaN(d)) throw httpError("Invalid 'from' date"); range.$gte = d; }
  if (to) { const d = new Date(to); if (isNaN(d)) throw httpError("Invalid 'to' date"); d.setUTCHours(23, 59, 59, 999); range.$lte = d; }
  if (from || to) filter.date = range;
  return filter;
};

// GET /api/expenses?page=1&limit=8&category=&search=&from=&to=
exports.getExpenses = async (req, res, next) => {
  try {
    const filter = buildFilter(req);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 8, 1), 50);
    const total = await Expense.countDocuments(filter);
    const pages = Math.max(Math.ceil(total / limit), 1);
    const page = Math.min(Math.max(parseInt(req.query.page) || 1, 1), pages);
    const [expenses, agg] = await Promise.all([
      Expense.find(filter).sort({ date: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
      Expense.aggregate([{ $match: filter }, { $group: { _id: null, sum: { $sum: "$amount" } } }]),
    ]);
    res.json({ expenses, page, pages, total, totalAmount: agg[0]?.sum || 0 });
  } catch (err) { next(err); }
};

// GET /api/expenses/summary -> all-time total, per-category, last 6 months, this month vs budget
exports.getSummary = async (req, res, next) => {
  try {
    const user = req.user._id;
    const now = new Date();
    const y = now.getUTCFullYear(), m = now.getUTCMonth();
    const sixMonthsAgo = new Date(Date.UTC(y, m - 5, 1));

    const [byCategory, monthlyRaw] = await Promise.all([
      Expense.aggregate([
        { $match: { user } },
        { $group: { _id: "$category", total: { $sum: "$amount" }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
      Expense.aggregate([
        { $match: { user, date: { $gte: sixMonthsAgo } } },
        { $group: { _id: { y: { $year: "$date" }, m: { $month: "$date" } }, total: { $sum: "$amount" } } },
      ]),
    ]);

    // Always return exactly 6 months, filling empty months with 0
    const monthly = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(Date.UTC(y, m - 5 + i, 1));
      const hit = monthlyRaw.find((r) => r._id.y === d.getUTCFullYear() && r._id.m === d.getUTCMonth() + 1);
      monthly.push({
        key: `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}`,
        label: d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
        total: hit ? hit.total : 0,
      });
    }
    const total = byCategory.reduce((s, c) => s + c.total, 0);
    res.json({ total, byCategory, monthly, thisMonth: monthly[5].total, budget: req.user.monthlyBudget });
  } catch (err) { next(err); }
};

// GET /api/expenses/export -> CSV of the filtered expenses
exports.exportCsv = async (req, res, next) => {
  try {
    const rows = await Expense.find(buildFilter(req)).sort({ date: -1 });
    const esc = (v) => {
      let s = String(v ?? "");
      if (/^[=+\-@]/.test(s)) s = "'" + s; // stops spreadsheet formula injection
      return `"${s.replace(/"/g, '""')}"`;
    };
    const lines = ["Date,Title,Category,Amount,Note"];
    rows.forEach((r) => lines.push([r.date.toISOString().slice(0, 10), esc(r.title), r.category, r.amount, esc(r.note)].join(",")));
    res.header("Content-Type", "text/csv");
    res.attachment("expenses.csv");
    res.send(lines.join("\n"));
  } catch (err) { next(err); }
};

// POST /api/expenses
exports.createExpense = async (req, res, next) => {
  try {
    const { title, amount, category, date, note } = req.body;
    res.status(201).json(await Expense.create({ user: req.user._id, title, amount, category, date, note }));
  } catch (err) { next(err); }
};

// PUT /api/expenses/:id  (only the owner can edit)
exports.updateExpense = async (req, res, next) => {
  try {
    checkId(req.params.id);
    const { title, amount, category, date, note } = req.body;
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { title, amount, category, date, note },
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json(expense);
  } catch (err) { next(err); }
};

// DELETE /api/expenses/:id  (only the owner can delete)
exports.deleteExpense = async (req, res, next) => {
  try {
    checkId(req.params.id);
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json({ message: "Expense deleted" });
  } catch (err) { next(err); }
};
