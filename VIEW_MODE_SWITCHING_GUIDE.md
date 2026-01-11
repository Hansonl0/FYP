# View Mode Switching Guide

**Feature:** Role-Based View Switching for Testing  
**Date:** January 11, 2026  
**Status:** ✅ Enhanced and Ready

---

## 🎯 Overview

Instructors and Admins can now easily switch between different role views to test the platform from different perspectives **without logging in and out**.

This is essential for:
- Testing student-facing features
- Verifying auto-grading UI
- Checking assignment submission flows
- Ensuring consistent user experience

---

## 👥 Who Can Switch Views?

| Role       | Can Switch? | Available Views           |
|------------|-------------|---------------------------|
| **ADMIN**      | ✅ Yes       | Student, Instructor, Admin |
| **INSTRUCTOR** | ✅ Yes       | Student, Instructor        |
| **STUDENT**    | ❌ No        | Student only               |

---

## 🎮 How to Use the View Switcher

### Location
The view switcher appears as a **floating panel** in the **bottom-right corner** of the screen.

### Components
- **3 Toggle Buttons** (Admins): Student, Instructor, Admin
- **2 Toggle Buttons** (Instructors): Student, Instructor
- **Visual Indicator**: Current mode shown in navbar badge
- **Info Banners**: Displayed on student pages when viewing as instructor/admin

---

## 📱 View Mode Features

### 1. Student View 👨‍🎓

**What You See:**
- My Assignments dashboard
- File submission interface (upload + paste)
- Codespace launch buttons
- Auto-grading results page
- Enrollment status

**Navigation Available:**
- Courses (enrolled only)
- My Assignments
- Dashboard (student courses)

**Testing Checklist:**
- ✅ Can see assigned courses
- ✅ Can view assignments
- ✅ Can submit files via upload or paste
- ✅ Can launch Codespaces
- ✅ Can view auto-grading results
- ✅ Cannot see instructor/admin features

**Visual Indicator:**
When viewing as student, you'll see:
```
┌────────────────────────────────────┐
│ ℹ️ You are viewing as a Student    │
│    for testing purposes            │
│                                    │
│ This is how students see their     │
│ assignments and submission         │
│ interface. Switch back using the   │
│ panel in the bottom-right corner.  │
└────────────────────────────────────┘
```

### 2. Instructor View 👨‍🏫

**What You See:**
- Course management
- Module library
- Assignment creation
- Auto-grading rubric builder
- Student enrollment management
- Submission viewing

**Navigation Available:**
- Courses (all)
- Module Library
- Dashboard (instructor courses)

**Testing Checklist:**
- ✅ Can create courses
- ✅ Can manage modules
- ✅ Can create assignments
- ✅ Can configure auto-grading
- ✅ Can enroll students
- ✅ Can view all submissions

### 3. Admin View 👑 (Admins Only)

**What You See:**
- All instructor features
- User management
- System administration
- Role management

**Navigation Available:**
- All instructor features
- Admin Dashboard
- User management

---

## 🔄 View Switching Workflow

### Quick Switch
1. Look at **bottom-right corner** of screen
2. See the floating view switcher panel
3. Click the desired view button
4. Page automatically refreshes to that view

### Example: Testing File Submission

**As Instructor:**
```
1. Create assignment with auto-grading enabled
2. Add rubrics and test cases
3. Switch to STUDENT view (bottom-right)
4. Navigate to "My Assignments"
5. Test file submission (upload or paste)
6. View auto-grading results
7. Switch back to INSTRUCTOR view
```

---

## 💡 Enhanced Features

### Info Banners

**On Student Dashboard:**
```
ℹ️ You are viewing as a Student for testing purposes

This is how students see their assignments and submission 
interface. Switch back to Instructor/Admin view using the 
panel in the bottom-right corner.
```

**On Grading Results Page:**
```
ℹ️ Viewing Student Results Page (Testing Mode)

This is how students see their auto-grading results 
and feedback.
```

### Enhanced Tooltips

Hover over view buttons to see detailed descriptions:

**Student View:**
- Title: "Student View"
- Description: "See what students see: assignments, submissions, and results"

**Instructor View:**
- Title: "Instructor View"
- Description: "Manage courses, create assignments, and configure auto-grading"

**Admin View:**
- Title: "Admin View"
- Description: "System administration and user management"

### Navbar Badge

The current view mode is displayed in the navbar:
```
[Courses] [My Assignments] [Dashboard]  🟦 STUDENT  [User Name] [Logout]
```

---

## 🧪 Testing Scenarios

### Scenario 1: Test Auto-Grading End-to-End

**As Instructor:**
1. Create course → Create module → Create assignment
2. Navigate to `/assignments/{id}/rubrics`
3. Enable auto-grading
4. Create OUTPUT_MATCH rubric
5. Add test case with expected output

**Switch to Student:**
6. Click "STUDENT" in view switcher
7. Navigate to "My Assignments"
8. Click "Submit File" on the assignment
9. Upload/paste code
10. Submit
11. Click "View Results"
12. See auto-grade score and feedback

**Switch back to Instructor:**
13. Click "INSTRUCTOR" in view switcher
14. View all submissions

### Scenario 2: Test File Submission Methods

**Switch to Student View:**
1. Go to "My Assignments"
2. Find an assignment
3. Test **Option 1**: Click "Submit File" → Upload File tab → Choose file
4. Test **Option 2**: Click "Submit File" → Paste Code tab → Paste code
5. Test **Option 3**: Click "Codespace" → Launch GitHub Codespace
6. Verify all three methods work

### Scenario 3: Verify Student Permissions

**Switch to Student View:**
1. Try accessing instructor-only routes
2. Verify you cannot see:
   - Module Library
   - Course edit buttons
   - Enrollment management
   - Rubric builder
3. Verify you can see:
   - My Assignments
   - Enrolled courses only
   - Submit buttons

---

## 🔧 Technical Details

### State Management
- View mode stored in `localStorage`
- Persists across page refreshes
- Separate keys for admins and instructors:
  - `adminViewMode` - Admin's preference
  - `instructorViewMode` - Instructor's preference

### Context Provider
```typescript
<ViewModeProvider viewMode={viewMode} canSwitchViews={canSwitchViews}>
  {children}
</ViewModeProvider>
```

### Hook Usage
```typescript
const { viewMode, canSwitchViews } = useViewMode();

// Check if viewing as student
const isViewingAsStudent = canSwitchViews && 
  viewMode === 'student' && 
  (user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN');
```

### Navigation Auto-Redirect
When view mode changes, automatically redirects to `/dashboard` to avoid permission errors.

---

## 🎨 UI Components

### ViewModeSwitcher
**Location:** Bottom-right floating panel  
**Component:** `frontend/src/components/ViewModeSwitcher.tsx`  
**Features:**
- Vertical toggle button group
- Material-UI Paper with elevation
- Icons for each role
- Enhanced tooltips with descriptions
- Arrow indicators

### Info Banners
**Component:** Material-UI Alert  
**Pages with banners:**
- `StudentDashboard.tsx`
- `GradingResults.tsx`

**Banner appears when:**
- `isViewingAsStudent === true`
- Shows helpful context about testing mode

---

## 📊 View Comparison

| Feature | Student View | Instructor View | Admin View |
|---------|-------------|-----------------|------------|
| View enrolled courses | ✅ | ✅ | ✅ |
| View all courses | ❌ | ✅ | ✅ |
| Create courses | ❌ | ✅ | ✅ |
| Submit assignments | ✅ | ✅ (as test) | ✅ (as test) |
| View own results | ✅ | N/A | N/A |
| Configure auto-grading | ❌ | ✅ | ✅ |
| Manage enrollment | ❌ | ✅ | ✅ |
| View all submissions | ❌ | ✅ | ✅ |
| User management | ❌ | ❌ | ✅ |
| Module library | ❌ | ✅ | ✅ |

---

## 🐛 Troubleshooting

### View switcher not appearing
**Check:**
- Are you logged in as ADMIN or INSTRUCTOR?
- Students don't have access to view switching

### Can't access student pages as instructor
**Solution:**
1. Switch to STUDENT view using bottom-right panel
2. Navigate to "My Assignments"
3. Info banner should confirm you're in student view

### View mode not persisting
**Solution:**
- Check browser localStorage is enabled
- Clear cache and reload
- Re-login if necessary

### Auto-redirect loop
**Cause:** Rare edge case with navigation  
**Solution:**
1. Switch to a different view
2. Clear localStorage: `localStorage.clear()`
3. Reload and login again

### Info banners not showing
**Check:**
- Are you actually viewing as student? Check navbar badge
- Make sure you're on a student-facing page
- Hard refresh: Ctrl+Shift+R

---

## ✅ Benefits

### For Instructors:
- ✅ **Quick Testing** - No need to create test student accounts
- ✅ **Realistic Preview** - See exactly what students see
- ✅ **Faster Development** - Test features immediately
- ✅ **Better UX** - Understand student experience

### For Admins:
- ✅ **Full Testing** - Test all three role perspectives
- ✅ **User Support** - Replicate student/instructor issues
- ✅ **Quality Assurance** - Verify features work for all roles
- ✅ **Documentation** - Screenshot all views easily

---

## 🚀 Usage Examples

### Example 1: Create and Test Assignment

```
1. [INSTRUCTOR VIEW]
   - Create assignment: "Triangle Pattern"
   - Add skeleton code
   - Navigate to rubrics page

2. [INSTRUCTOR VIEW]
   - Enable auto-grading
   - Add OUTPUT_MATCH rubric
   - Add test case with expected output

3. [Switch to STUDENT VIEW]
   - Go to My Assignments
   - See info banner (confirms student view)
   - Click "Submit File"

4. [STUDENT VIEW]
   - Paste code in dialog
   - Submit
   - Wait for auto-grading

5. [STUDENT VIEW]
   - Click "View Results"
   - See score and feedback
   - See info banner (confirms student view)

6. [Switch to INSTRUCTOR VIEW]
   - Review submission
   - Check grading results in database
```

### Example 2: Debug Student Issue

```
Student reports: "I can't submit my assignment"

1. [Switch to STUDENT VIEW]
2. Navigate to same assignment
3. Attempt submission
4. Identify issue from student perspective
5. [Switch to INSTRUCTOR VIEW]
6. Fix the issue
7. [Switch to STUDENT VIEW]
8. Verify fix works
```

---

## 📝 Quick Reference

| Action | How To |
|--------|--------|
| Switch View | Click button in bottom-right panel |
| Check Current View | Look at badge in navbar |
| Access Student Pages | Switch to STUDENT view first |
| Access Instructor Features | Switch to INSTRUCTOR view |
| Access Admin Panel | Switch to ADMIN view (admins only) |
| Confirm Testing Mode | Look for blue info banner |

---

## 🎯 Key URLs by View

### Student View URLs:
- `/my-assignments` - Student assignment dashboard
- `/submissions/{id}/results` - Auto-grade results
- `/courses` - Enrolled courses only

### Instructor View URLs:
- `/module-library` - Module templates
- `/courses/{id}/modules` - Manage modules
- `/courses/{id}/enrollment` - Enroll students
- `/assignments/{id}/rubrics` - Configure auto-grading

### Admin View URLs:
- `/admin/dashboard` - Admin panel
- All instructor URLs

---

**View switching is now enhanced and ready for testing!** 🎉

Use the floating panel in the bottom-right to switch between roles and test all features seamlessly.
