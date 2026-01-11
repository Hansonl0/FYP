# Setting Up ADMIN Account for Testing

## Overview
ADMIN accounts have **both** instructor AND student permissions, allowing you to test all features in one account!

## Quick Setup

### Step 1: Sign In First
1. Go to `http://localhost:5173`
2. Click "Login with GitHub"
3. Authorize the app
4. You'll be signed in with **STUDENT** role by default

### Step 2: Update to ADMIN Role

**Option A: Using Prisma Studio (Easiest)**

1. Open Prisma Studio:
   ```bash
   cd backend
   npx prisma studio
   ```

2. In the browser (http://localhost:5555):
   - Click on the **User** table
   - Find your user (by GitHub username or email)
   - Click to edit the row
   - Change **role** field to: `ADMIN`
   - Click **Save**

**Option B: Using Seed Script**

1. Edit the seed script:
   ```bash
   # Open backend/prisma/seed.ts
   ```

2. Add your GitHub username to admins:
   ```typescript
   const ROLE_ASSIGNMENTS = {
     admins: [
       'your-github-username', // Add your username here
     ],
     instructors: [],
   };
   ```

3. Run the seed script:
   ```bash
   cd backend
   npm run seed
   ```

**Option C: Direct Database Query**

```bash
cd backend
npx prisma db execute --stdin
```

Then paste:
```sql
UPDATE "User" 
SET role = 'ADMIN' 
WHERE username = 'your-github-username';
```

### Step 3: Refresh Your Session

**IMPORTANT**: You must sign out and sign back in for the role change to take effect!

1. Click "Logout" in the platform
2. Sign in again with GitHub
3. Your new JWT token will have ADMIN permissions

### Step 4: Verify ADMIN Access

After signing back in, you should see:

✅ **Student Features:**
- "My Assignments" link in navigation
- Can launch student codespaces
- Can view assignments

✅ **Instructor Features:**
- "Module Library" link in navigation
- "Create Course" button
- "Manage Modules" option
- "Preview Student View" buttons

✅ **Admin Features:**
- Access to all courses (even unpublished)
- Can manage any course (not just own)
- Full system access

## Testing Workflow

With your ADMIN account, you can test the complete flow:

### 1. Create a Course (as Instructor)
1. Go to Courses → Create Course
2. Fill in title and description
3. Publish the course

### 2. Create Modules and Assignments (as Instructor)
1. Open your course → Manage Modules
2. Add a module
3. Add assignments with skeleton code
4. Click "Preview Student View" to test

### 3. Enroll Yourself (as Student)
1. Go to your course
2. Use the enrollment feature or API to enroll yourself

### 4. Work on Assignment (as Student)
1. Go to "My Assignments"
2. Click "Start Assignment"
3. Work in the codespace

### 5. Grade Work (as Instructor)
1. View submissions
2. Grade the assignment

All from the same account! 🎉

## Navigation Differences by Role

### STUDENT Role
- My Assignments
- Courses (view published)
- Dashboard

### INSTRUCTOR Role
- Courses (view all + create)
- Module Library
- Dashboard
- Manage features (edit, modules, enrollment)

### ADMIN Role (You!)
- **Everything from STUDENT** ✅
- **Everything from INSTRUCTOR** ✅
- Plus: System management, user roles, etc.

## Troubleshooting

### "I updated my role but still see STUDENT features only"
**Solution**: Sign out and sign back in. The JWT token needs to be refreshed.

### "Create Course button doesn't appear"
**Solution**: 
1. Check role in database (Prisma Studio)
2. Sign out and sign back in
3. Check browser console for errors

### "My Assignments link doesn't appear"
**Solution**: The frontend should now show this for ADMIN users. Make sure you saved the Layout.tsx changes.

### "I can't see my test assignment as a student"
**Solution**: 
1. Make sure you enrolled yourself in the course
2. Check the course has published assignments
3. Check the module contains the assignment

## Quick Database Check

To verify your role:

```bash
cd backend
npx prisma studio
```

Look at the User table → find your record → check the `role` field = `ADMIN`

## Role Permissions Reference

| Feature | STUDENT | INSTRUCTOR | ADMIN |
|---------|---------|------------|-------|
| View courses | Published | All | All |
| Create courses | ❌ | ✅ | ✅ |
| Create modules/assignments | ❌ | ✅ | ✅ |
| Preview assignments | ❌ | Own courses | All |
| Launch student codespace | ✅ | ✅ | ✅ |
| Grade submissions | ❌ | Own courses | All |
| Manage user roles | ❌ | ❌ | ✅ |

## Success Checklist

After setting up ADMIN, you should be able to:

- [ ] See "My Assignments" in navigation
- [ ] See "Module Library" in navigation
- [ ] See "Create Course" button on Courses page
- [ ] Create a course
- [ ] Add modules and assignments
- [ ] Preview assignments (Preview Student View button)
- [ ] View the assignment in "My Assignments"
- [ ] Launch a student codespace for the assignment
- [ ] Work in the codespace

**You're now set up to test the entire platform! 🚀**
