CREATE TABLE employees (
  id                 INT IDENTITY(1,1) PRIMARY KEY,
  email              NVARCHAR(200) NOT NULL UNIQUE,
  full_name          NVARCHAR(200) NOT NULL,
  emirates_id        NVARCHAR(20)  NOT NULL,
  department         NVARCHAR(100) NULL,
  role               NVARCHAR(20)  NOT NULL DEFAULT 'employee', -- employee | manager | hr | admin
  manager_id         INT NULL REFERENCES employees(id),
  annual_entitlement INT NOT NULL DEFAULT 30,
  annual_balance     DECIMAL(5,1) NOT NULL DEFAULT 30,
  password_hash      NVARCHAR(100) NOT NULL,
  created_at         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE leave_requests (
  id             INT IDENTITY(1,1) PRIMARY KEY,
  employee_id    INT NOT NULL REFERENCES employees(id),
  type           NVARCHAR(20) NOT NULL,
  start_date     DATE NOT NULL,
  end_date       DATE NOT NULL,
  days           DECIMAL(5,1) NOT NULL,
  reason         NVARCHAR(1000) NULL,
  attachment_key NVARCHAR(400) NULL,
  status         NVARCHAR(20) NOT NULL DEFAULT 'pending',
  decided_by     INT NULL REFERENCES employees(id),
  decided_at     DATETIME2 NULL,
  decision_note  NVARCHAR(1000) NULL,
  created_at     DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX ix_leave_employee ON leave_requests(employee_id, start_date);
