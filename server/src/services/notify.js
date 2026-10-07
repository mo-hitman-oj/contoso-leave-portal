const nodemailer = require("nodemailer");
const config = require("../config");
const { query } = require("../db");

const transport = nodemailer.createTransport({
  host: config.mail.host,
  port: config.mail.port,
  secure: false,
});

async function notifyManager(user, request) {
  if (!user.managerId) return;
  const rows = await query("SELECT email, full_name FROM employees WHERE id = @id", { id: user.managerId });
  const manager = rows[0];
  if (!manager) return;
  try {
    await transport.sendMail({
      from: config.mail.from,
      to: manager.email,
      subject: `Leave request from ${user.email}`,
      text: `${user.email} requested ${request.days} day(s) of ${request.type} leave from ${request.start_date}.`,
    });
  } catch (err) {
    console.warn("Mail failed", err.message);
  }
}

async function notifyEmployee(request) {
  const rows = await query("SELECT email FROM employees WHERE id = @id", { id: request.employee_id });
  if (!rows[0]) return;
  try {
    await transport.sendMail({
      from: config.mail.from,
      to: rows[0].email,
      subject: `Your leave request was ${request.status}`,
      text: `Your ${request.type} leave request (${request.days} day(s)) was ${request.status}.`,
    });
  } catch (err) {
    console.warn("Mail failed", err.message);
  }
}

module.exports = { notifyManager, notifyEmployee };
