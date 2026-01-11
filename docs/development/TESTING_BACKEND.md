# Testing Guide - New Features

## Prerequisites

Make sure both backend and frontend are running:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

---

## Feature 1: Module Management (Backend Only - Test with API)

### Create Module:
```bash
POST http://localhost:3000/api/courses/:courseId/modules
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "title": "Introduction to JavaScript",
  "description": "Learn JS basics"
}
```

### Get Modules:
```bash
GET http://localhost:3000/api/courses/:courseId/modules
Authorization: Bearer <your-jwt-token>
```

---

## Feature 2: Enrollment Management (Frontend + Backend)

### Step-by-Step Test:

1. **Login as Instructor**
   - Go to `http://localhost:5173/login`
   - Login with GitHub (make sure your account has INSTRUCTOR role)

2. **Go to Your Course**
   - Navigate to `http://localhost:5173/courses`
   - Click on one of your courses
   - You should now see a **"Manage Enrollment"** button in the top right

3. **Click "Manage Enrollment"**
   - You'll be taken to `/courses/:courseId/enrollment`
   - You should see:
     - Page title: "Manage Enrollment"
     - Course name
     - Statistics card showing "Total Students: 0"
     - Empty state message: "No students enrolled yet"
     - "Add Students" button

4. **Click "Add Students"**
   - A modal should open: "Add Students to Course"
   - You should see:
     - Search bar
     - List of all students (with avatars if available)
     - Checkboxes next to each student
     - "Select All" button
     - "Assign X Student(s)" button

5. **Select Students**
   - Check one or more students
   - The button should update: "Assign 2 Students"
   - Click the button
   - Modal should close
   - Table should refresh showing enrolled students

6. **Remove a Student**
   - Click the red delete icon next to a student
   - Confirmation dialog appears
   - Click "Remove"
   - Student disappears from the list

---

## Feature 3: Codespace Integration (Test with API)

### Fork Assignment Template:
```bash
POST http://localhost:3000/api/assignments/:assignmentId/fork
Authorization: Bearer <student-jwt-token>
Content-Type: application/json

{
  "newRepoName": "my-assignment-solution"
}
```

**Expected Response:**
```json
{
  "success": true,
  "repository": {
    "name": "my-assignment-solution",
    "url": "https://github.com/student/my-assignment-solution",
    "cloneUrl": "https://github.com/student/my-assignment-solution.git"
  },
  "message": "Repository forked successfully"
}
```

### Create Codespace for Assignment:
```bash
POST http://localhost:3000/api/assignments/:assignmentId/codespace
Authorization: Bearer <student-jwt-token>
Content-Type: application/json

{
  "repoUrl": "https://github.com/student/my-assignment-solution"
}
```

**Expected Response:**
```json
{
  "success": true,
  "codespace": {
    "name": "codespace-name",
    "url": "https://codespaces.new/...",
    "status": "Available"
  },
  "message": "Codespace created successfully"
}
```

---

## Troubleshooting

### "Manage Enrollment" button not showing:
- Make sure you're logged in as INSTRUCTOR or ADMIN
- Make sure you're viewing a course you created (or you're an ADMIN)
- Check browser console for errors
- Verify your JWT token has the correct role

### Modal not opening:
- Check browser console for import errors
- Make sure `StudentSelectionModal.tsx` is in the correct location:
  `frontend/src/components/enrollment/StudentSelectionModal.tsx`

### API returning 401/403:
- Your JWT token might be expired - logout and login again
- Check that you have the correct role (use `npm run seed` in backend)
- Verify you own the course (instructors can only manage their own courses)

### No students showing in modal:
- Create some test users with STUDENT role
- Sign in with those accounts at least once
- Run `npm run seed` to assign roles

---

## Visual Verification Checklist

### Course Detail Page (`/courses/:id`):
- [ ] Course title displays
- [ ] Instructor name shows in chip
- [ ] "Published" or "Draft" status visible
- [ ] **"Manage Enrollment" button visible** (instructors only)
- [ ] Stats cards show (Enrolled Students, Modules, Assignments)
- [ ] Course description displays
- [ ] Module count shows

### Enrollment Management Page (`/courses/:id/enrollment`):
- [ ] Page title "Manage Enrollment"
- [ ] Course name subtitle
- [ ] Back button works
- [ ] "Add Students" button visible
- [ ] Stats card shows "Total Students: X"
- [ ] Table displays enrolled students (when not empty)
- [ ] Empty state shows when no students
- [ ] Delete buttons visible next to each student

### Student Selection Modal:
- [ ] Opens when "Add Students" clicked
- [ ] Title: "Add Students to Course"
- [ ] Search bar functional
- [ ] Students list displays
- [ ] Avatars show (if available)
- [ ] Checkboxes work
- [ ] "Select All" button works
- [ ] "Assign X Student(s)" button updates count
- [ ] Button disabled when no students selected
- [ ] Modal closes after successful assignment

---

## Quick Test Script

1. **Create a course** (as instructor)
2. **View course details** - confirm "Manage Enrollment" button shows
3. **Click "Manage Enrollment"**
4. **Click "Add Students"**
5. **Select 2-3 students**
6. **Click "Assign"**
7. **Verify students appear in table**
8. **Remove one student**
9. **Confirm student is removed**

**Expected time:** 2-3 minutes

---

## API Endpoints to Test

### Working Endpoints:
- ✅ `GET /api/students` - List all students
- ✅ `GET /api/students/unassigned/:courseId` - Unassigned students
- ✅ `GET /api/courses/:courseId/students` - Enrolled students
- ✅ `POST /api/courses/:courseId/students` - Assign students
- ✅ `DELETE /api/courses/:courseId/students/:studentId` - Remove student
- ✅ `POST /api/courses/:courseId/modules` - Create module
- ✅ `GET /api/courses/:courseId/modules` - List modules
- ✅ `POST /api/assignments/:id/fork` - Fork template
- ✅ `POST /api/assignments/:id/codespace` - Create codespace

---

## Common Issues and Solutions

### Issue: Changes not reflected
**Solution:** Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)

### Issue: Module/Component not found
**Solution:** Restart frontend dev server:
```bash
cd frontend
# Stop server (Ctrl+C)
npm run dev
```

### Issue: API 404 errors
**Solution:** Restart backend dev server:
```bash
cd backend
# Stop server (Ctrl+C)
npm run dev
```

### Issue: TypeScript errors in frontend
**Solution:** Check import paths in CourseDetail.tsx and ManageEnrollment.tsx

---

## Success Indicators

You'll know everything is working when:
1. ✅ "Manage Enrollment" button appears on course detail pages
2. ✅ Clicking it takes you to enrollment management page
3. ✅ You can search and select students
4. ✅ You can assign multiple students at once
5. ✅ You can remove students
6. ✅ Stats update in real-time

---

**If everything above works, all features are properly connected! 🎉**
