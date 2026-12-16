const jwt = require("jsonwebtoken");
const User = require("../models/User");

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, monthlyBudget: u.monthlyBudget });
const bad = (res, message, status = 400) => res.status(status).json({ message });

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (typeof password !== "string" || password.length < 6) return bad(res, "Password must be at least 6 characters");
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: sign(user._id), user: publicUser(user) });
  } catch (err) { next(err); }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string") return bad(res, "Email and password are required");
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user || !(await user.matchPassword(password))) return bad(res, "Wrong email or password", 401);
    res.json({ token: sign(user._id), user: publicUser(user) });
  } catch (err) { next(err); }
};

// GET /api/auth/me
exports.me = (req, res) => res.json(publicUser(req.user));

// PUT /api/auth/budget
exports.updateBudget = async (req, res, next) => {
  try {
    const budget = Number(req.body.monthlyBudget);
    if (Number.isNaN(budget)) return bad(res, "Budget must be a number");
    req.user.monthlyBudget = budget;
    await req.user.save(); // runs the min: 0 validator
    res.json(publicUser(req.user));
  } catch (err) { next(err); }
};
