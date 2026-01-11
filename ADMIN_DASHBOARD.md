# Admin Dashboard - User Role Management

## Overview
The admin dashboard allows administrators to manage user roles (STUDENT, INSTRUCTOR, ADMIN) by searching for users by GitHub username, email, or full name, and changing their roles through an intuitive interface.

## Access the Admin Dashboard

### Prerequisites
1. You must have an **ADMIN** role assigned to your account
2. You must be in **ADMIN** view mode (if you can switch view modes)
3. You must be logged in

### Accessing the Dashboard

1. Navigate to your application dashboard
2. Look for the **"Admin"** button in the navigation bar (only visible when in ADMIN view mode)
3. Click the **"Admin"** button or navigate directly to `/admin/dashboard`

## Features

### User List
The admin dashboard displays a table of all users in the system with the following information:
- **Username**: GitHub username
- **Email**: User's email address
- **Name**: User's full name (if available)
- **Current Role**: The user's current role (STUDENT, INSTRUCTOR, or ADMIN)
- **Actions**: Dropdown to change user role

### Search and Filter
- Use the search field at the top to filter users by:
  - GitHub username (e.g., "Hansonl0")
  - Email address (e.g., "user@example.com")
  - Full name (e.g., "John Doe")
- The search is case-insensitive and updates in real-time
- The count shows how many users match your search criteria

### Changing User Roles

1. Locate the user you want to modify in the table
2. Click the dropdown in the **"Actions"** column showing the current role
3. Select the new role:
   - **STUDENT**: Basic user who can enroll in courses and submit assignments
   - **INSTRUCTOR**: Can create/manage courses, grade assignments, and view course analytics
   - **ADMIN**: Full system access including user role management
4. A confirmation dialog will appear asking you to confirm the role change
5. Click **"Confirm"** to apply the change or **"Cancel"** to abort
6. A success message will appear, and the table will update automatically

### ADMIN Role Protection

**Important**: ADMIN accounts cannot change their own role to prevent accidental permission loss.

- If a user has the ADMIN role, their role selector will be **disabled** and show only "ADMIN"
- A tooltip explains why: "ADMIN accounts cannot change their own role to prevent accidental permission loss"
- If you need to demote an ADMIN account, ask another admin to change the role, or use the backend seed script
- This protection helps prevent accidentally losing admin access to the system

## Permissions by Role

| Feature | STUDENT | INSTRUCTOR | ADMIN |
|---------|---------|------------|-------|
| View courses | ✅ | ✅ | ✅ |
| Enroll in courses | ✅ | ✅ | ✅ |
| Submit assignments | ✅ | ✅ | ✅ |
| Create courses | ❌ | ✅ | ✅ |
| Grade assignments | ❌ | ✅ (own) | ✅ |
| Manage user roles | ❌ | ❌ | ✅ |
| View all users | ❌ | ❌ | ✅ |
| Access admin dashboard | ❌ | ❌ | ✅ |

## Setting Up Admins (Initial Setup)

### Method 1: Using the Seed Script
If you're setting up the system for the first time:

1. Users must sign in via GitHub OAuth at least once
2. Edit `backend/prisma/seed.ts`:
   ```typescript
   const ROLE_ASSIGNMENTS = {
     admins: [
       'Hansonl0',  // GitHub username
     ],
     instructors: [
       'tutor1',
     ],
   };
   ```
3. Run: `cd backend && npm run seed`

### Method 2: Using the Admin Dashboard
Once you have at least one admin account:
1. Access the admin dashboard
2. Search for the user you want to promote
3. Change their role to ADMIN
4. They will have admin access on their next login

## Error Handling

### "Forbidden: Insufficient permissions"
- You don't have ADMIN role
- Solution: Ask your admin to promote your account, or use the seed script

### "Failed to load users. Make sure you are an admin."
- Your account doesn't have ADMIN role permissions
- Solution: Check your role in the database or use the seed script

### User not appearing in list
- Ensure the user has signed in at least once via GitHub OAuth
- Solution: Have the user log in first, then try searching again

## Tips and Best Practices

1. **Search before changing**: Use the search feature to quickly find users
2. **Confirm changes**: Always review the confirmation dialog before confirming role changes
3. **Test role changes**: After changing a role, ask the user to log out and log back in to ensure the new role takes effect
4. **View mode**: Remember that you can only access the admin dashboard when in ADMIN view mode - use the view mode switcher if needed

## API Endpoints (For Reference)

### List All Users (Admin Only)
```bash
GET /api/users
Authorization: Bearer <admin-jwt-token>
```

### Update User Role (Admin Only)
```bash
PUT /api/users/:userId/role
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json

{
  "role": "ADMIN" | "INSTRUCTOR" | "STUDENT"
}
```

## Troubleshooting

**Problem**: Admin button not visible in navigation
- **Solution**: Make sure you're viewing in ADMIN mode. Click the view mode chip and select ADMIN.

**Problem**: Changes not taking effect
- **Solution**: Have the user log out and log back in to refresh their JWT token with the new role.

**Problem**: Can't find a specific user
- **Solution**: Ensure they've signed in at least once. The user must exist in the database before they can be managed through the admin dashboard.
