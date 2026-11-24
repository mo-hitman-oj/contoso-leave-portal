const express = require("express");
const { query } = require("../db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// HR search: name, department or Emirates ID
router.get("/search", requireAuth, requireRole("hr", "admin"), async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();
    const dept = req.query.department;
    let sqlText =
      "SELECT id, full_name, email, department, emirates_id, annual_balance FROM employees " +
      "WHERE (full_name LIKE @q OR emirates_id LIKE @q)";
    const params = { q: `%${q}%` };
    if (dept) {
      sqlText += " AND department = @dept";
      params.dept = dept;
    }
    sqlText += " ORDER BY full_name";
    const rows = await query(sqlText, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get("/:id/balance", requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      "SELECT annual_entitlement, annual_balance FROM employees WHERE id = @id",
      { id: Number(req.params.id) }
    );
    res.json(rows[0] || null);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
