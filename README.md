# Store Rating Platform

A role-based store discovery and rating backend with administrator, normal-user,
and store-owner workflows.

## Problem

The project organizes users and stores into a rating system where permissions
and analytics differ by role.

## Implemented Features

- Role-based authentication middleware
- Administrator user and store management
- Normal-user store discovery and rating
- Store-owner rating analytics
- Password updates
- Request validation and centralized error handling

## Architecture

```mermaid
flowchart LR
  Client[Frontend client] --> API[Express REST API]
  API --> Auth[JWT and role middleware]
  Auth --> Controllers[Controllers]
  Controllers --> Models[Data models]
  Models --> PostgreSQL[(PostgreSQL)]
```

## Technology Stack

- JavaScript
- Node.js and Express.js
- PostgreSQL
- JWT
- Input and role middleware

The repository currently contains the backend implementation. A packaged
frontend is not present in this repository snapshot.

## Directory Structure

```text
config/
controllers/
middlewares/
models/
prisma/
routes/
utils/
validators/
server.js
```

## Installation

Prerequisites:

- Node.js and npm
- PostgreSQL

No root `package.json` is currently present, so dependency installation and
start scripts must be restored or documented before this repository can be run
directly from a clean checkout.

Create `config/.env` from `.env.example` and replace placeholders:

```text
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
JWT_SECRET=a-long-random-secret
JWT_EXPIRES_IN=1d
PORT=5000
CLIENT_URL=http://localhost:5173
```

Never commit real database credentials, JWT secrets, SMTP credentials, or app
passwords.

## Testing

Automated tests are not currently present.

## Known Limitations

- The repository snapshot lacks a root dependency manifest.
- The frontend is not included.
- Prisma seed and migration workflows should be verified before setup
  instructions are treated as reproducible.
- No CI workflow or test suite is included.

## Future Improvements

- Add a package manifest and lockfile
- Add API and database integration tests
- Document migrations and seeds
- Add CI build and test verification
