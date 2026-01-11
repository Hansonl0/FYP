# Role-Based Access Control (RBAC)

## Overview

The platform supports three user roles:
- **STUDENT**: Default role for new users, can enroll in courses and submit assignments
- **INSTRUCTOR**: Can create and manage courses, grade assignments
- **ADMIN**: Full access to all features, including user role management

## Setting Up Admin and Instructor Accounts

### Method 1: Using the Seed Script (Recommended)

1. **First, users must sign in via GitHub OAuth at least once** to create their account in the database

2. Edit `backend/prisma/seed.ts` and add their GitHub usernames:

```typescript
const ROLE_ASSIGNMENTS = {
  admins: [
    'github-username-1',
    'github-username-2',
  ],
  instructors: [
    'tutor-username-1',
    'tutor-username-2',
  ],
};
```

3. Run the seed script:

```bash
cd backend
npm run seed
```

The script will:
- Assign roles to users matching the specified usernames/emails
- Display current users and their roles
- Show warnings if users haven't signed in yet

### Method 2: Using the Admin API

Once you have at least one admin account (created via seed script), you can manage roles through the API.

#### Update User Role (Admin Only)

```bash
PUT /api/users/:userId/role
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json

{
  "role": "ADMIN" | "INSTRUCTOR" | "STUDENT"
}
```

#### List All Users (Admin Only)

```bash
GET /api/users
Authorization: Bearer <admin-jwt-token>
```

### Method 3: Direct Database Update

For initial setup, you can directly update the database:

```bash
cd backend
npx prisma studio
```

Then navigate to the User table and update the `role` field.

## Using Role-Based Middleware

Protect routes with role requirements:

```typescript
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '@prisma/client';

// Require authentication
router.use(authenticate);

// Require specific role(s)
router.post('/courses', authorize(UserRole.INSTRUCTOR, UserRole.ADMIN), createCourse);
router.put('/users/:id/role', authorize(UserRole.ADMIN), updateUserRole);
```

## Role Permissions

### STUDENT
- View published courses
- Enroll in courses
- Submit assignments
- View own submissions and grades
- Create personal codespaces

### INSTRUCTOR
- All student permissions
- Create and manage own courses
- Create modules, lessons, and assignments
- Grade student submissions
- View enrolled students

### ADMIN
- All instructor permissions
- Manage user roles
- View all users
- Access all courses (even unpublished)
- System-wide management

## Testing Roles

1. Create test accounts by signing in with different GitHub accounts
2. Use the seed script to assign different roles
3. Test API endpoints with different role tokens
4. Verify authorization errors when accessing restricted endpoints

## Troubleshooting

**"User not found" when running seed script**
- The user must sign in via GitHub OAuth at least once before roles can be assigned
- Check the username spelling in the seed script

**"Forbidden: Insufficient permissions"**
- Verify your JWT token is valid and not expired
- Check that your user has the required role in the database
- Ensure the authorization middleware is applied correctly

**How to reset a user's role**
- Run the seed script again with updated role assignments
- Use Prisma Studio to manually update the role
- Use the admin API endpoint if you have admin access
