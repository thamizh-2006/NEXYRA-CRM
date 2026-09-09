# NEXYRA CRM

A full-stack customer relationship management application for managing customers, contacts, leads, deals, tasks, activities, notifications, reports, and team access.

## Features

- Dashboard with sales and pipeline insights
- Customer and contact management
- Lead tracking and lead conversion
- Deal pipeline and detail views
- Tasks, activities, notes, and notifications
- Reports and analytics
- Authentication with role-based access control
- Password reset by email verification code
- Admin user management
- SQLite database powered by Prisma
- Responsive React interface with drag-and-drop interactions

## Tech Stack

**Frontend**

- React 18 and TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack Query
- Zustand
- Recharts
- Framer Motion

**Backend**

- Node.js and Express
- TypeScript
- Prisma ORM
- SQLite
- JWT authentication
- Zod validation
- Nodemailer for password reset email

## Project Structure

```text
.
├── backend/     Express API, Prisma schema, migrations, and seed data
├── frontend/    React and Vite client application
└── README.md
```

## Requirements

- Node.js 18 or newer
- npm 9 or newer
- A configured SMTP account if password reset emails are needed

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd crm
```

### 2. Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 3. Configure the backend

Create a local environment file from the example:

```bash
cd ../backend
copy .env.example .env
```

On macOS or Linux, use:

```bash
cp .env.example .env
```

Update `.env` with a unique `JWT_SECRET`. Configure the SMTP values if you want password reset emails to work.

### 4. Create and seed the database

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

The seed command creates demo users and sample CRM data. It clears existing development data before inserting the demo records.

### 5. Start the application

Open two terminals.

**Backend**

```bash
cd backend
npm run dev
```

The API runs at `http://localhost:5000`.

**Frontend**

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

The Vite development server proxies `/api` requests to the backend automatically.

## Demo Accounts

All seeded accounts use the password `Password123!`.

| Role | Email |
| --- | --- |
| Admin | `admin@nexyra.com` |
| Manager | `manager@nexyra.com` |
| Sales representative | `marcus@nexyra.com` |
| Sales representative | `emily@nexyra.com` |

Do not use these credentials in production.

## Environment Variables

Backend variables are documented in [`backend/.env.example`](backend/.env.example).

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | API server port | `5000` |
| `DATABASE_URL` | Prisma database connection | `file:./dev.db` |
| `JWT_SECRET` | Secret used to sign authentication tokens | A long random value |
| `FRONTEND_URL` | Allowed frontend origin | `http://localhost:5173` |
| `SMTP_HOST` | SMTP server hostname | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_SECURE` | Use TLS connection | `false` |
| `SMTP_USER` | SMTP username | Your SMTP account |
| `SMTP_PASSWORD` | SMTP password or provider app password | Your SMTP secret |
| `SMTP_FROM` | Sender address for reset emails | Your verified sender |

Never commit `.env` files, database files, JWT secrets, SMTP credentials, or other private configuration.

## Available Commands

### Backend

```bash
npm run dev          # Start the API in watch mode
npm run build        # Compile TypeScript
npm start            # Run the compiled API
npm test             # Run backend tests
npm run db:generate  # Generate the Prisma client
npm run db:push      # Apply the schema to the database
npm run db:seed      # Insert development seed data
npm run db:studio    # Open Prisma Studio
npm run db:reset     # Reset and reseed the development database
```

### Frontend

```bash
npm run dev          # Start the Vite development server
npm run build        # Type-check and build the frontend
npm run preview      # Preview the production build
npm test             # Run frontend tests
```

## Production Notes

- Use a production database instead of the local SQLite database when appropriate.
- Set a strong, unique `JWT_SECRET` through the hosting provider's secret manager.
- Configure `FRONTEND_URL` to the deployed frontend origin.
- Use a verified SMTP sender and provider-specific app password.
- Build both applications before deployment:

```bash
cd backend && npm run build
cd ../frontend && npm run build
```

- Add HTTPS, secure secret storage, database backups, and monitoring before handling real customer data.

## Security

If the local `.env` file has ever been shared, committed, or uploaded, immediately rotate the SMTP password and JWT secret. Removing a secret from the latest commit does not remove it from Git history or invalidate it.

## License

No license has been specified yet.
