const express = require("express");
const multer = require("multer");
const { query } = require("../db");
const { requireAuth } = require("../middleware/auth");
const { uploadAttachment } = require("../services/attachments");
const { notifyManager, notifyEmployee } = require("../services/notify");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const LEAVE_TYPES = ["annual", "sick", "compassionate", "unpaid"];

function workingDaysBetween(start, end) {
  let days = 0;
  for (let d = new Date(start); d <= new Date(end); d.setDate(d.getDate() + 1)) {
    if (d.getDay() !== 0 && d.getDay() !== 6) days += 1;
  }
  return days;
}

// My requests
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      "SELECT * FROM leave_requests WHERE employee_id = @employeeId ORDER BY start_date DESC",
      { employeeId: req.user.id }
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Requests waiting for me (manager view)
router.get("/pending", requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT lr.*, e.full_name AS employee_name
         FROM leave_requests lr
         JOIN employees e ON e.id = lr.employee_id
        WHERE e.manager_id = @managerId AND lr.status = 'pending'
        ORDER BY lr.created_at`,
      { managerId: req.user.id }
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT lr.*, e.full_name AS employee_name, e.email AS employee_email, e.manager_id
         FROM leave_requests lr
         JOIN employees e ON e.id = lr.employee_id
        WHERE lr.id = @id`,
      { id: Number(req.params.id) }
    );
    if (!rows.length) return res.status(404).json({ error: "Not found" });
    const request = rows[0];
    const canSee =
      request.employee_id === req.user.id ||
      request.manager_id === req.user.id ||
      ["hr", "admin"].includes(req.user.role);
    if (!canSee) return res.status(404).json({ error: "Not found" });
    return res.json(request);
  } catch (err) {
    return next(err);
  }
});

router.post("/", requireAuth, upload.single("attachment"), async (req, res, next) => {
  try {
    const { type, startDate, endDate, reason } = req.body;
    if (!LEAVE_TYPES.includes(type)) {
      return res.status(400).json({ error: "Unknown leave type" });
    }
    const days = workingDaysBetween(startDate, endDate);
    if (!days) return res.status(400).json({ error: "Invalid dates" });
    let newBalance = null;
    if (type === "annual") {
      const [emp] = await query("SELECT annual_balance FROM employees WHERE id = @id", { id: req.user.id });
      newBalance = Number(emp.annual_balance) - days;
      if (newBalance < 0) return res.status(400).json({ error: "Not enough annual leave" });
    }

    let attachmentKey = null;
    if (req.file) {
      attachmentKey = await uploadAttachment(req.user.id, req.file);
    }

    const rows = await query(
      `INSERT INTO leave_requests (employee_id, type, start_date, end_date, days, reason, attachment_key, status)
       OUTPUT INSERTED.*
       VALUES (@employeeId, @type, @startDate, @endDate, @days, @reason, @attachmentKey, 'pending')`,
      { employeeId: req.user.id, type, startDate, endDate, days, reason, attachmentKey }
    );
    if (type === "annual") {
      await query("UPDATE employees SET annual_balance = @balance WHERE id = @id", {
        balance: newBalance,
        id: req.user.id,
      });
    }
    await notifyManager(req.user, rows[0]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.put("/:id/approve", requireAuth, async (req, res, next) => {
  try {
    const decision = req.body.decision === "reject" ? "rejected" : "approved";
    const owner = await query(
      `SELECT e.manager_id FROM leave_requests lr JOIN employees e ON e.id = lr.employee_id
        WHERE lr.id = @id AND lr.status = 'pending'`,
      { id: Number(req.params.id) }
    );
    if (!owner.length) return res.status(404).json({ error: "Not found" });
    if (owner[0].manager_id !== req.user.id) {
      return res.status(403).json({ error: "Only the employee's manager can decide this request" });
    }
    const rows = await query(
      `UPDATE leave_requests
          SET status = @status, decided_by = @decidedBy, decided_at = SYSUTCDATETIME(), decision_note = @note
       OUTPUT INSERTED.*
        WHERE id = @id`,
      { status: decision, decidedBy: req.user.id, note: req.body.note || null, id: Number(req.params.id) }
    );
    if (!rows.length) return res.status(404).json({ error: "Not found" });
    await notifyEmployee(rows[0]);
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    await query(
      "DELETE FROM leave_requests WHERE id = @id AND employee_id = @employeeId AND status = 'pending'",
      { id: Number(req.params.id), employeeId: req.user.id }
    );
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
