const mongoose = require("mongoose");

const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Other"];

const expenseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }, // owner
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: [100, "Title is too long (max 100)"] },
    amount: { type: Number, required: [true, "Amount is required"], min: [0.01, "Amount must be greater than 0"] },
    category: { type: String, enum: { values: CATEGORIES, message: "Invalid category" }, default: "Other" },
    date: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: [300, "Note is too long (max 300)"] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Expense", expenseSchema);
module.exports.CATEGORIES = CATEGORIES;
