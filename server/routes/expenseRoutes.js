const express = require("express");
const c = require("../controllers/expenseController");
const protect = require("../middleware/auth");
const router = express.Router();

router.use(protect); // every expense route needs a logged-in user

router.get("/summary", c.getSummary); // fixed paths must come before "/:id"
router.get("/export", c.exportCsv);
router.route("/").get(c.getExpenses).post(c.createExpense);
router.route("/:id").put(c.updateExpense).delete(c.deleteExpense);

module.exports = router;
