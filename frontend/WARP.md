# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is the frontend for the Codespace Learning Platform, a modern Learning Management System (LMS) that integrates GitHub Codespaces. Built with React 18, TypeScript, Material-UI, and Vite.

## Common Commands

### Development
```powershell
npm run dev           # Start dev server on port 5173
npm run build         # TypeScript check + Vite build
npm run preview       # Preview production build
npm run typecheck     # Run TypeScript compiler without emitting files
npm run lint          # ESLint check with max 0 warnings
```

### Environment Setup
Copy `.env.example` to `.env` and configure:
- `VITE_API_URL`: Backend API endpoint (default: http://localhost:3000/api)
- `VITE_GITHUB_CLIENT_ID`: GitHub OAuth client ID

## Architecture

### State Management
- **Zustand** with persistence middleware for auth state
- `authStore.ts` handles authentication, storing token/user in localStorage as 'auth-storage'
- Auth state: `{ token, user, isAuthenticated, setAuth(), logout() }`

### API Communication
- Centralized **axios** instance in `services/api.ts`
- Auto-injects Bearer token from Zustand store into all requests
- Intercepts 401 responses to auto-logout and redirect to `/login`
- Proxied through Vite dev server: `/api` → `http://localhost:3000`

### Routing & Authentication
- React Router v6 with `<PrivateRoute>` wrapper component in `App.tsx`
- Protected routes require authentication, redirect to `/login` if not authenticated
- OAuth flow: `/login` → GitHub OAuth → `/auth/callback` → fetch user from `/auth/me` → store in Zustand → redirect to `/dashboard`
- All authenticated pages wrapped in `<Layout>` component with AppBar navigation

### Routing Structure
- **Public routes**: `/` (Home), `/login`, `/auth/callback`
- **Protected routes**: `/dashboard`, `/courses`, `/courses/:id`
- All protected routes render within `<Layout>` component

### Path Aliases
- `@/*` resolves to `src/*` (configured in vite.config.ts and tsconfig.json)
- Use `import { foo } from '@/components/Foo'` instead of relative paths

### Material-UI Theme
- Single theme defined in `App.tsx` using `createTheme()`
- Light mode with primary: #2196f3, secondary: #f50057
- `<CssBaseline />` provides consistent baseline styles

## Project Structure Specifics

- **components/**: Reusable UI components (currently only Layout.tsx)
- **pages/**: Route-level page components mapped 1:1 with routes
- **services/**: API client and external service integrations
- **store/**: Zustand state management stores
- **hooks/**, **types/**, **utils/**: Currently empty, reserved for future use

## Backend Integration

Backend runs on port 3000 (Express + TypeScript + Prisma + PostgreSQL). API endpoints:
- `POST /api/auth/github` - Initiates OAuth flow
- `GET /api/auth/me` - Returns current user (requires Bearer token)

In production (Docker), nginx proxies `/api` requests to backend container on port 3000.

## Docker Deployment

Multi-stage Dockerfile:
1. Build stage: `npm ci` + `npm run build` produces `/app/dist`
2. Runtime: nginx:alpine serves static files from `/usr/share/nginx/html`
3. nginx.conf handles SPA routing (`try_files`) and proxies `/api` to backend:3000
