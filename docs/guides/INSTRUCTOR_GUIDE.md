# Instructor Guide

## Getting Started as an Instructor

### Step 1: Verify Your Role

1. **Sign in** via GitHub OAuth
2. Check if you see a **"Create Course"** button on the Courses page
3. If not, you need to be assigned the INSTRUCTOR role

### Step 2: Get Instructor Role

If you don't have the INSTRUCTOR role yet:

1. Make sure you've signed in at least once
2. Run the seed script:
   ```bash
   cd backend
   npm run seed
   ```
3. **Sign out and sign back in** to get a new JWT token with the updated role

### Step 3: Restart Services

For the new functionality to work:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

## Instructor Features

### ✅ Create Courses

1. Go to **Courses** page
2. Click **"Create Course"** button (visible only to instructors/admins)
3. Fill in:
   - **Course Title** (required)
   - **Description** (required)
   - **Publish immediately** (optional toggle)
4. Click **"Create Course"**

### ✅ View All Courses

- Go to **Courses** page
- See all published courses
- Your created courses will appear here

### 🚧 Coming Soon

These backend endpoints exist but UI is not yet built:

- Edit/delete courses
- Create modules and lessons
- Create assignments
- Grade student submissions
- View enrolled students

## Role Capabilities

### INSTRUCTOR vs ADMIN

| Feature | INSTRUCTOR | ADMIN |
|---------|-----------|-------|
| Create courses | ✅ | ✅ |
| Edit own courses | ✅ | ✅ |
| Grade assignments | ✅ (own courses) | ✅ (all) |
| Manage user roles | ❌ | ✅ |
| View all users | ❌ | ✅ |

## Troubleshooting

**Problem:** "Create Course" button doesn't appear
- **Solution:** Sign out and sign back in (old JWT token has old role)

**Problem:** Getting "Forbidden: Insufficient permissions" error
- **Solution:** 
  1. Verify your role with `npm run seed` in backend folder
  2. Make sure backend is restarted
  3. Sign out and sign back in

**Problem:** Course not appearing after creation
- **Solution:** Only **published** courses appear in the list. Create with "Publish immediately" toggled on.

## What's Already Built

✅ **Backend:**
- Course creation API
- Course listing API
- Role-based authorization
- GitHub OAuth authentication

✅ **Frontend:**
- Create Course page
- Course listing with cards
- Role-based UI (Create button only for instructors)
- Protected routes

## Next Steps

To expand the platform, you can:

1. Build module/lesson creation UI
2. Build assignment creation UI
3. Build grading interface
4. Add course editing capabilities
5. Add student enrollment tracking
