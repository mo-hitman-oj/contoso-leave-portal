require("dotenv").config();

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} must be set`);
  return value;
}

module.exports = {
  port: Number(process.env.PORT || 4000),
  env: process.env.NODE_ENV || "development",
  jwtSecret: requireEnv("JWT_SECRET"),
  jwtExpiresIn: "8h",
  db: {
    server: process.env.DB_SERVER || "localhost",
    database: process.env.DB_NAME || "LeavePortal",
    user: process.env.DB_USER || "leave_app",
    password: process.env.DB_PASSWORD,
    options: {
      encrypt: true,
      trustServerCertificate: process.env.NODE_ENV !== "production",
    },
  },
  attachments: {
    bucket: process.env.ATTACHMENTS_BUCKET || "contoso-leave-attachments",
    region: process.env.ATTACHMENTS_REGION || "me-central-1",
    accessKeyId: process.env.ATTACHMENTS_ACCESS_KEY_ID,
    secretAccessKey: process.env.ATTACHMENTS_SECRET_ACCESS_KEY,
  },
  mail: {
    host: process.env.SMTP_HOST || "smtp.contoso.example",
    port: Number(process.env.SMTP_PORT || 587),
    from: process.env.MAIL_FROM || "leave@contoso.example",
  },
};
