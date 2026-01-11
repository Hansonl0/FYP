# Quick Start: Setting Up User Roles

## Step-by-Step Guide

### 1. Sign In First
All users who need admin/instructor roles must **sign in via GitHub OAuth first** at:
```
http://localhost:3000/api/auth/github
```

This creates their account in the database.

### 2. Configure Roles
Edit `backend/prisma/seed.ts` and add GitHub usernames:

```typescript
const ROLE_ASSIGNMENTS = {
  admins: [
    'Hansonl0',  // Your admin accounts
  ],
  instructors: [
    'Hansonl0',  // Your instructor/tutor accounts
  ],
};
```

### 3. Run the Seed Script
```bash
cd backend
npm run seed
```

You should see output like:
```
✓ Assigned ADMIN role to Hansonl0 (email@example.com)
✓ Assigned INSTRUCTOR role to tutor1 (tutor@example.com)

Current users:
┌─────────┬──────────┬───────────────────┬──────────┬────────────┐
│ (index) │ username │ email             │ name     │ role       │
├─────────┼──────────┼───────────────────┼──────────┼────────────┤
│ 0       │ Hansonl0 │ email@example.com │ John Doe │ 'ADMIN'    │
│ 1       │ tutor1   │ tutor@example.com │ Tutor    │'INSTRUCTOR'│
└─────────┴──────────┴───────────────────┴──────────┴────────────┘
```

### 4. Verify Roles
You can verify roles are set correctly using:

**Option A: API (requires admin token)**
```bash
curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  http://localhost:3000/api/users
```

**Option B: Prisma Studio**
```bash
cd backend
npx prisma studio
```
Navigate to the User table and check the `role` column.

## Managing Roles Later

### As an Admin (via API)
```bash
# Update a user's role
curl -X PUT http://localhost:3000/api/users/{userId}/role \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"role": "INSTRUCTOR"}'

# List all users
curl http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Re-running the Seed Script
You can run `npm run seed` multiple times. It will update existing users' roles based on your configuration.

## Role Capabilities

| Feature | STUDENT | INSTRUCTOR | ADMIN |
|---------|---------|------------|-------|
| View courses | ✅ | ✅ | ✅ |
| Enroll in courses | ✅ | ✅ | ✅ |
| Submit assignments | ✅ | ✅ | ✅ |
| Create courses | ❌ | ✅ | ✅ |
| Grade assignments | ❌ | ✅ (own courses) | ✅ |
| Manage user roles | ❌ | ❌ | ✅ |
| View all users | ❌ | ❌ | ✅ |

## Troubleshooting

**Problem:** "User not found" when running seed
- **Solution:** The user must sign in via GitHub OAuth at least once

**Problem:** Still getting "Forbidden" errors after setting role
- **Solution:** Get a new JWT token by signing in again (old tokens have the old role)

**Problem:** Need to change username in seed script
- **Solution:** You can use either GitHub username OR email address in the arrays

For more details, see `backend/ROLES.md`
