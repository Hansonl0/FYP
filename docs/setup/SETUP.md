# Setup Guide

This guide walks you through setting up the Codespace Learning Platform from scratch in a new location.

## Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
- **Node.js** (v18.0.0 or higher) - [Download](https://nodejs.org/)
- **npm** (v9.0.0 or higher) - Comes with Node.js
- **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/download/)
- **Git** - [Download](https://git-scm.com/downloads)

### Verify Installation
```bash
node --version    # Should be >= 18.0.0
npm --version     # Should be >= 9.0.0
psql --version    # Should be >= 14
```

### GitHub OAuth Application
You'll need to create a GitHub OAuth App:
1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the details:
   - **Application name**: Codespace Learning Platform (or any name)
   - **Homepage URL**: `http://localhost:5173`
   - **Authorization callback URL**: `http://localhost:3000/api/auth/github/callback`
4. Save the **Client ID** and generate a **Client Secret**

## Installation Steps

### 1. Clone the Repository
```bash
git clone <repository-url>
cd codespace-learning-platform
```

### 2. Install Dependencies
Install all packages for frontend, backend, and shared workspaces:
```bash
npm install
```

This will install:
- **Root workspace**: `concurrently`
- **Backend**: Express, Prisma, TypeScript, Jest, bcrypt, jsonwebtoken, passport, octokit, and dev tools
- **Frontend**: React, Vite, Material-UI, axios, react-router-dom, TypeScript, and dev tools
- **Shared**: Common types and utilities

### 3. Database Setup

#### Create PostgreSQL Database
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE codespace_lms;

# Create user (optional, if not using default)
CREATE USER your_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE codespace_lms TO your_user;

# Exit psql
\q
```

### 4. Configure Environment Variables

#### Backend Environment
```bash
# Copy the example file
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your configuration:
```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/codespace_lms
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long
GITHUB_CLIENT_ID=your_github_oauth_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/github/callback
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**Important Notes:**
- Replace `your_password` with your PostgreSQL password
- Replace `your_github_oauth_client_id` and `your_github_oauth_client_secret` with values from GitHub OAuth App
- Use a strong random string for `JWT_SECRET` (at least 32 characters)

#### Frontend Environment
```bash
# Copy the example file
cp frontend/.env.example frontend/.env
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000/api
VITE_GITHUB_CLIENT_ID=your_github_oauth_client_id
```

### 5. Initialize Database

Run migrations to create database tables:
```bash
cd backend
npm run migrate
```

Seed the database with initial data (optional):
```bash
npm run seed
cd ..
```

## Running the Application

### Development Mode

From the root directory, run both frontend and backend:
```bash
npm run dev
```

Or run them separately:
```bash
# Backend only (from root)
npm run dev --workspace=backend

# Frontend only (from root)
npm run dev --workspace=frontend
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api
- **API Docs**: http://localhost:3000/api/docs

## Verification

### Test the Setup

1. **Run tests**:
   ```bash
   npm test
   ```

2. **Lint code**:
   ```bash
   npm run lint
   ```

3. **Type check**:
   ```bash
   npm run typecheck
   ```

### Manual Verification
1. Open http://localhost:5173 in your browser
2. You should see the login page
3. Try logging in with GitHub OAuth

## Production Build

```bash
# Build all workspaces
npm run build

# Start production server
cd backend
npm start
```

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running: `pg_ctl status` or check your system services
- Verify credentials in `DATABASE_URL`
- Check if the database exists: `psql -U postgres -l`

### Port Conflicts
If ports 3000 or 5173 are already in use:
- Change `PORT` in `backend/.env`
- Update `VITE_API_URL` in `frontend/.env` accordingly
- Update Vite port in `frontend/vite.config.ts` if needed

### GitHub OAuth Issues
- Verify callback URL matches exactly in GitHub OAuth App settings
- Ensure `GITHUB_CALLBACK_URL` in backend `.env` matches
- Check that Client ID and Secret are correct

### Migration Errors
```bash
# Reset database (WARNING: deletes all data)
cd backend
npx prisma migrate reset

# Then re-run migrations and seed
npm run migrate
npm run seed
```

### Node Version Issues
Use nvm (Node Version Manager) to switch versions:
```bash
nvm install 18
nvm use 18
```

## Project Structure
```
codespace-learning-platform/
├── backend/              # Express API server
│   ├── src/             # Source code
│   ├── prisma/          # Database schema and migrations
│   ├── .env             # Backend environment variables
│   └── package.json
├── frontend/            # React application
│   ├── src/            # Source code
│   ├── .env            # Frontend environment variables
│   └── package.json
├── shared/             # Shared types and utilities
│   └── src/
└── package.json        # Root workspace configuration
```

## Additional Resources
- [Node.js Documentation](https://nodejs.org/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)

## Support
If you encounter issues not covered here, please check the main README.md or open an issue in the repository.
