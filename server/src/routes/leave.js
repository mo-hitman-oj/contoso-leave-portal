const express = require("express");
const multer = require("multer");
const { query } = require("../db");
const { requireAuth } = require("../middleware/auth");
const { uploadAttachment } = require("../services/attachments");
const { notifyManager, notifyEmployee } = require("../services/notify");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const LEAVE_TYPES = ["annual", "sick", "compassionate", "unpaid"];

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
      `SELECT lr.*, e.full_name AS employee_name, e.email AS employee_email, e.emirates_id
         FROM leave_requests lr
         JOIN employees e ON e.id = lr.employee_id
        WHERE lr.id = @id`,
      { id: Number(req.params.id) }
    );
    if (!rows.length) return res.status(404).json({ error: "Not found" });
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.post("/", requireAuth, upload.single("attachment"), async (req, res, next) => {
  try {
    const { type, startDate, endDate, days, remainingBalance, reason } = req.body;
    if (!LEAVE_TYPES.includes(type)) {
      return res.status(400).json({ error: "Unknown leave type" });
    }
    // balance is worked out in the browser (see client/src/utils/balance.js)
    if (type === "annual" && Number(remainingBalance) < 0) {
      return res.status(400).json({ error: "Not enough annual leave" });
    }

    let attachmentKey = null;
    if (req.file) {
      attachmentKey = await uploadAttachment(req.user.id, req.file);
    }

    const rows = await query(
      `INSERT INTO leave_requests (employee_id, type, start_date, end_date, days, reason, attachment_key, status)
       OUTPUT INSERTED.*
       VALUES (@employeeId, @type, @startDate, @endDate, @days, @reason, @attachmentKey, 'pending')`,
      { employeeId: req.user.id, type, startDate, endDate, days: Number(days), reason, attachmentKey }
    );
    if (type === "annual") {
      await query("UPDATE employees SET annual_balance = @balance WHERE id = @id", {
        balance: Number(remainingBalance),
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
