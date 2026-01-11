# Codespace Learning Platform

A modern Learning Management System (LMS) that integrates GitHub Codespaces to provide an interactive coding education platform, similar to Moodle but tailored for developers.

## Overview

This platform enables educators to create courses, assignments, and learning paths while seamlessly connecting students to GitHub Codespaces for hands-on coding practice and project work.

## 📚 Documentation

**All documentation has been organized into categories for easier navigation:**

👉 **[📖 SYSTEM OVERVIEW](docs/SYSTEM_OVERVIEW.md)** - **Complete system documentation in one place** ⭐

👉 **[Documentation Index](docs/INDEX.md)** - Detailed documentation hub

### Quick Links
- 📋 [System Overview](docs/SYSTEM_OVERVIEW.md) - Complete system understanding
- 🚀 [Setup Guide](docs/setup/SETUP.md) - Installation and configuration
- 📖 [Instructor Guide](docs/guides/INSTRUCTOR_GUIDE.md) - Create and manage courses
- 💻 [API Reference](docs/development/API_REFERENCE.md) - All available endpoints
- 🎯 [Feature Guides](docs/features/) - Detailed documentation for each feature
- 📝 [Changelog](docs/history/FIXES.md) - Implementation history

---

## Features

- **Course Management**: Create and manage courses, modules, and learning materials
- **GitHub Integration**: Direct integration with GitHub Codespaces for coding environments
- **Assignment System**: Create, submit, and grade coding assignments
- **User Management**: Role-based access control (Admin, Instructor, Student)
- **Progress Tracking**: Monitor student progress and completion rates
- **OAuth Authentication**: Secure login via GitHub OAuth

## Architecture

### Frontend
- React 18 with TypeScript
- React Router for navigation
- Material-UI for components
- Axios for API communication

### Backend
- Node.js with Express
- TypeScript
- PostgreSQL database
- Prisma ORM
- GitHub API integration
- JWT authentication

### Shared
- Common TypeScript types and utilities
- Shared validation schemas

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- PostgreSQL >= 14
- GitHub OAuth App credentials

## Getting Started

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit .env files with your configuration
```

### Database Setup

```bash
# Navigate to backend
cd backend

# Run migrations
npm run migrate

# Seed database (optional)
npm run seed
```

### Development

```bash
# Run both frontend and backend in development mode
npm run dev

# Or run individually
npm run dev --workspace=frontend
npm run dev --workspace=backend
```

### Building for Production

```bash
# Build all workspaces
npm run build

# Start production server
cd backend
npm start
```

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/codespace_lms
JWT_SECRET=your_jwt_secret
GITHUB_CLIENT_ID=Ov23liTonWwQj80d0sYT
GITHUB_CLIENT_SECRET=53c3139267e98334a56206860414e75c9a971f60
GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/github/callback
PORT=3000
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000/api
VITE_GITHUB_CLIENT_ID=Ov23liTonWwQj80d0sYT
```

## Project Structure

```
codespace-learning-platform/
├── backend/           # Express API server
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   └── utils/
│   └── prisma/
├── frontend/          # React application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── utils/
│   └── public/
└── shared/            # Shared types and utilities
    └── src/
```

## API Documentation

API documentation is available at `/api/docs` when running the development server.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License
