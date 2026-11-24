const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../config");
const { query } = require("../db");
const rateLimit = require("express-rate-limit");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true });

router.post("/login", loginLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const rows = await query(
      "SELECT id, email, full_name, emirates_id, role, manager_id, password_hash FROM employees WHERE email = @email",
      { email }
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password || "", user.password_hash))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    console.info("Login OK", { userId: user.id, role: user.role });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, managerId: user.manager_id },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );
    res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
    return res.json({ id: user.id, name: user.full_name, role: user.role });
  } catch (err) {
    return next(err);
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ ok: true });
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      "SELECT id, email, full_name, department, role, manager_id, annual_entitlement FROM employees WHERE id = @id",
      { id: req.user.id }
    );
    res.json(rows[0] || null);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
