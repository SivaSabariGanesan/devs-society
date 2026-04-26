# Devs Society Backend

Backend API for the Devs Society Portal. This service is built with Node.js, Express, TypeScript, and Supabase.

## Features

- Authentication for users and admins with JWT
- Supabase-powered database access
- Event management and registration flows
- QR code verification and check-in APIs
- Photo upload support for user profiles and event images
- Admin and super-admin dashboards APIs
- Email notifications via SMTP
- Cashfree payment integration for paid events

## Tech Stack

- Node.js + Express
- TypeScript
- Supabase PostgreSQL
- JWT authentication
- Multer for file uploads
- Nodemailer for email
- Cashfree for payments

## Requirements

- Node.js 18+ recommended
- npm
- A Supabase project
- Optional SMTP credentials if email is enabled
- Optional Cashfree credentials if paid events are used

## Installation

From the backend folder:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the backend root and set the values below.

```env
PORT=5050
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

JWT_SECRET=your_jwt_secret

CASHFREE_ENV=SANDBOX
CASHFREE_SANDBOX_CLIENT_ID=your_sandbox_client_id
CASHFREE_SANDBOX_CLIENT_SECRET=your_sandbox_client_secret
CASHFREE_PROD_CLIENT_ID=your_prod_client_id
CASHFREE_PROD_CLIENT_SECRET=your_prod_client_secret

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@example.com
SMTP_PASS=your_email_app_password

MONGODB_URI=mongodb://localhost:27017/devs-portal
```

### Required variables

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `JWT_SECRET`

### Common optional variables

- `PORT`
- `NODE_ENV`
- `FRONTEND_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CASHFREE_ENV`
- `CASHFREE_SANDBOX_CLIENT_ID`
- `CASHFREE_SANDBOX_CLIENT_SECRET`
- `CASHFREE_PROD_CLIENT_ID`
- `CASHFREE_PROD_CLIENT_SECRET`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `MONGODB_URI`

## Available Scripts

```bash
npm run dev
npm run dev:watch
npm run dev:simple
npm run build
npm start
npm run db:setup
npm run db:fix
npm run db:verify
npm run db:temp
npm test
```

## Running Locally

1. Install dependencies.
2. Create and fill the `.env` file.
3. Start the backend:

```bash
npm run dev
```

4. Open the health endpoint:

```bash
GET /api/health
```

The default port is `5050`.

## Database Setup

The project uses Supabase for the database layer.

Useful maintenance commands:

- `npm run db:setup` - migrate data to Supabase
- `npm run db:fix` - run database fix scripts
- `npm run db:verify` - verify database fixes
- `npm run db:temp` - run temporary workaround scripts

If you are setting up Supabase storage for photos, see [BACKEND_SUPABASE_SETUP.md](BACKEND_SUPABASE_SETUP.md).

## API Overview

Main route groups:

- `/api/auth`
- `/api/users`
- `/api/events`
- `/api/admin`
- `/api/super-admin`
- `/api/college-admin`
- `/api/public`
- `/api/event-forms`
- `/api/qr-code`

Health check:

- `GET /api/health`

## Notes

- The backend initializes Supabase on startup and retries the connection if needed.
- JWT authentication requires `JWT_SECRET` to be set.
- Production deployments should set `NODE_ENV=production`.
- Review the setup guides in this folder for detailed Supabase and local testing instructions.
