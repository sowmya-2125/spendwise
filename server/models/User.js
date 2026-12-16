const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: [60, "Name is too long"] },
    email: {
      type: String, required: [true, "Email is required"], unique: true, lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, "Enter a valid email"],
    },
    password: { type: String, required: true, select: false }, // never returned by default
    monthlyBudget: { type: Number, default: 0, min: [0, "Budget cannot be negative"] },
  },
  { timestamps: true }
);

// Hash the password before saving (only when it changed)
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model("User", userSchema);
