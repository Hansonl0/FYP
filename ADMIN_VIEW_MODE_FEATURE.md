# ADMIN View Mode Switcher & Self-Enrollment

## Overview
ADMIN users can now:
1. **Switch between Student/Instructor/Admin views** with a floating toggle button
2. **Self-enroll in courses** to test the student experience

## Features Implemented

### ✅ View Mode Switcher

**What It Does:**
- Floating toggle button in the bottom-right corner (only visible to ADMIN users)
- Three view modes: **Student**, **Instructor**, **Admin**
- Persists selection in localStorage (remembers your preference)
- Navigation bar shows current mode as a colored chip

**How It Works:**
- **Student Mode**: Shows only student features (My Assignments, view courses)
- **Instructor Mode**: Shows only instructor features (Module Library, Create Course, Manage features)
- **Admin Mode**: Shows BOTH student AND instructor features

**Benefits:**
- No need to rebuild admin UI when adding student/instructor features
- Test features as different user types without logging out
- Cleaner interface - see only what you need
- Easy to switch between contexts

### ✅ Self-Enrollment for Testing

**What It Does:**
- ADMIN users can enroll themselves in any course
- Allows testing the complete student workflow

**Where:**
- Go to any Course Detail page
- See "Enroll Myself (Testing)" button at the top
- After enrolling, see "✓ Enrolled" chip
- Course now appears in "My Assignments"

**Why:**
- Test student experience without creating separate accounts
- Verify assignment launch workflow
- Check if skeleton code works correctly
- Test submission flow (when implemented)

## User Guide

### Using the View Mode Switcher

1. **Login as ADMIN** (see SETUP_ADMIN_ACCOUNT.md)
2. **Look for the floating button** in the bottom-right corner
3. **Click your desired mode**:
   - **Student** - See only student features
   - **Instructor** - See only instructor features  
   - **Admin** - See everything

4. **Navigation updates automatically**:
   - Student mode: Shows "My Assignments"
   - Instructor mode: Shows "Module Library"
   - Admin mode: Shows both

5. **Your choice is saved** - returns to your last selection on next login

### Testing Student Features

1. **Switch to Instructor mode** (or Admin mode)
2. **Create a course** with modules and assignments
3. **Go to the course detail page**
4. **Click "Enroll Myself (Testing)"**
5. **Switch to Student mode** (or Admin mode)
6. **Click "My Assignments"** in navigation
7. **See your course assignments** and launch codespaces!

## Technical Details

### Components Created

**ViewModeSwitcher.tsx** (`frontend/src/components/ViewModeSwitcher.tsx`)
- Floating toggle button group
- Three modes with icons
- Tooltips on hover
- Styled with Material-UI

### Changes Made

**Layout.tsx** (`frontend/src/components/Layout.tsx`)
- Added view mode state (stored in localStorage)
- Dynamic navigation based on view mode
- Shows current mode chip for ADMIN
- Includes ViewModeSwitcher for ADMIN users

**CourseDetail.tsx** (`frontend/src/pages/CourseDetail.tsx`)
- Added enrollment status check
- Added self-enrollment button for ADMIN
- Shows "✓ Enrolled" chip when enrolled
- Success/error messages

### State Management

```typescript
// View mode stored in localStorage
const viewMode = localStorage.getItem('adminViewMode') || 'admin';

// Navigation logic
const showInstructorFeatures = isAdmin 
  ? viewMode === 'instructor' || viewMode === 'admin' 
  : user?.role === 'INSTRUCTOR';

const showStudentFeatures = isAdmin 
  ? viewMode === 'student' || viewMode === 'admin' 
  : user?.role === 'STUDENT';
```

## View Mode Comparison

| Feature | Student Mode | Instructor Mode | Admin Mode |
|---------|-------------|-----------------|------------|
| My Assignments | ✅ | ❌ | ✅ |
| Module Library | ❌ | ✅ | ✅ |
| Create Course | ❌ | ✅ | ✅ |
| Manage Enrollment | ❌ | ✅ | ✅ |
| Self-Enroll | ❌ | ❌ | ✅ |
| View Mode Switcher | ❌ | ❌ | ✅ |

## Testing Workflow Example

### Complete End-to-End Test

1. **Start in Admin/Instructor Mode**
   ```
   - Create course "JavaScript 101"
   - Add module "Week 1"
   - Add assignment with skeleton code
   - Click "Preview Student View" to verify
   ```

2. **Self-Enroll**
   ```
   - Go to course detail page
   - Click "Enroll Myself (Testing)"
   - See success message
   ```

3. **Switch to Student Mode**
   ```
   - Click floating button → Select "Student"
   - Notice navigation changes
   - "My Assignments" link appears
   - "Module Library" link disappears
   ```

4. **Test Student Experience**
   ```
   - Click "My Assignments"
   - See "JavaScript 101" assignment
   - Click "Start Assignment"
   - Codespace launches
   - Work on assignment
   ```

5. **Switch Back to Instructor Mode**
   ```
   - Click floating button → Select "Instructor"
   - Go to course → Manage Modules
   - View submissions (when implemented)
   - Grade work (when implemented)
   ```

All from one account! 🎉

## UI Elements

### Floating View Switcher
- **Position**: Fixed bottom-right
- **Style**: Vertical toggle button group
- **Color**: Selected mode is highlighted
- **Icons**: 
  - Student: Person icon
  - Instructor: School icon
  - Admin: Admin Panel Settings icon

### Mode Indicator
- **Location**: Top navigation bar
- **Style**: Small colored chip
- **Text**: Current mode (e.g., "STUDENT", "INSTRUCTOR", "ADMIN")
- **Color**: Primary blue

### Enrollment Button
- **Text**: "Enroll Myself (Testing)"
- **Color**: Green (success)
- **Icon**: PersonAdd
- **After enrolling**: Shows "✓ Enrolled" chip

## Future Enhancements

### Possible Improvements
1. **Quick Switch in Navigation** - Add mode switcher to navbar
2. **View Mode Shortcuts** - Keyboard shortcuts (Alt+1/2/3)
3. **Remember Last Page** - Return to same page after mode switch
4. **View Mode Badge** - Show mode on dashboard
5. **Multiple Enrollments** - Track which courses admin enrolled in for testing
6. **Unenroll Option** - Remove admin from course after testing

### Planned Features Using View Mode
- **Student Submission Flow** - Test in student mode
- **Instructor Grading** - Grade in instructor mode
- **Admin Reports** - System-wide analytics in admin mode
- **Course Analytics** - Different views per mode

## Troubleshooting

### "View Mode Switcher doesn't appear"
**Solution**: Make sure you're logged in as ADMIN role

### "Mode doesn't change when I click"
**Solution**: Check browser console for errors, try refreshing page

### "Can't see enrolled course in My Assignments"
**Solution**: 
1. Verify you clicked "Enroll Myself (Testing)"
2. Check "✓ Enrolled" chip appears
3. Switch to Student or Admin mode
4. The course should appear in My Assignments

### "Lost my view mode preference"
**Solution**: View mode is stored in localStorage. Clearing browser data will reset it to Admin mode.

## Files Modified

**Frontend:**
- ✅ `frontend/src/components/ViewModeSwitcher.tsx` - NEW
- ✅ `frontend/src/components/Layout.tsx` - Updated with view mode logic
- ✅ `frontend/src/pages/CourseDetail.tsx` - Added self-enrollment

## API Used

**Self-Enrollment:**
```
POST /courses/:courseId/students
Body: { studentIds: [userId] }
```

This uses the existing enrollment endpoint - ADMIN can enroll anyone, including themselves!

## Success! ✅

ADMIN users can now:
- ✅ Toggle between Student/Instructor/Admin views
- ✅ See only relevant features for each mode
- ✅ Enroll themselves in courses for testing
- ✅ Test complete student workflow
- ✅ Switch contexts without logging out
- ✅ Have a cleaner, more focused interface

**This makes testing and development much easier!** 🚀
