const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const config = require("./config");

const authRoutes = require("./routes/auth");
const leaveRoutes = require("./routes/leave");
const employeeRoutes = require("./routes/employees");

const app = express();

// allow the Vite dev server and the Teams tab to call us
app.use(cors({ origin: true, credentials: true })); // "*" for now, lock down later
app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/leave", leaveRoutes);
app.use("/api/employees", employeeRoutes);

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message, stack: err.stack });
});

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`Leave portal API listening on ${config.port}`);
  });
}

module.exports = app;
