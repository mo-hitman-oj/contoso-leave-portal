# Contoso Leave Portal

> **Fictional sample application.** This repository is a sample built for software-assurance demos. It contains
> **intentional security, privacy and quality flaws** and is **not for production use**. Contoso is a fictional
> company; all people, emails and data in this repository are invented. Any resemblance to real people or
> companies is coincidental.

Self-service leave requests for Contoso employees in the UAE. Employees request annual, sick and compassionate
leave; managers approve or reject; HR sees balances across the company.

Built by the People Systems team with **GitHub Copilot** and **MAI Code 2** ("vibe-coded in a week").

## Features

- Sign in with your Contoso email and password (JWT session cookie).
- Request annual, sick, compassionate and unpaid leave, with optional attachments (medical certificates).
- **Only the employee's manager can approve or reject a request.**
- Employees can only see their own leave requests; HR can see everyone's.
- Leave balances are calculated and enforced on the server, following UAE Labour Law (30 days annual leave).
- Employee search for HR (name, department, Emirates ID).
- Email notifications to the manager when a request is submitted.
- Personal data (Emirates ID, contact details) is never written to logs.

## Stack

| Layer    | Tech                                   |
|----------|----------------------------------------|
| Client   | React 18 + Vite, React Router, Axios   |
| Server   | Node 18, Express 4, JWT                |
| Database | Azure SQL / SQL Server (`mssql`)       |
| Files    | S3-compatible bucket (legacy, me-central-1) |

## Getting started

```bash
cp .env.example .env          # fill in DB and SMTP settings
cd server && npm install && npm run dev
cd client && npm install && npm run dev
```

The schema lives in `server/sql/schema.sql`. Run it against an empty database before first start.

## Tests

```bash
cd server && npm test
```

## Team

People Systems · Contoso Middle East (fictional)
