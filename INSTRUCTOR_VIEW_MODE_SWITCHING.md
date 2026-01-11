# Instructor View Mode Switching Feature

## Overview
Instructors can now switch to a student view to see exactly how their courses, modules, and assignments appear to students. This allows instructors to verify that hidden submissions, deadlines, and other instructor-only settings work correctly from the student perspective.

## Features Implemented

### 1. View Mode Switching for Instructors
- **Who can use it:** INSTRUCTOR and ADMIN roles
- **What they can see:**
  - **INSTRUCTORS:** Can switch between `STUDENT` and `INSTRUCTOR` views (no ADMIN view)
  - **ADMINS:** Can switch between `STUDENT`, `INSTRUCTOR`, and `ADMIN` views (all three)

### 2. Auto-Navigation on View Switch
When an instructor/admin switches their view mode, the application automatically navigates to the dashboard (`/dashboard`). This ensures:
- Users are never left on a page inaccessible to their switched role
- Example: If an instructor is on `/courses/:id/edit` (instructor-only page) and switches to student view, they're immediately taken to `/dashboard` where they can see the course as a student would

### 3. Session Persistence
View mode preference is saved to browser localStorage:
- **For ADMINS:** Saved as `adminViewMode`
- **For INSTRUCTORS:** Saved as `instructorViewMode`
- Persists across page refreshes and browser sessions
- Each role type has its own storage key to prevent conflicts

### 4. Visual Indicators
- **Floating Button (bottom-right):** Shows available view mode options
- **Header Chip:** Displays current view mode (e.g., "STUDENT", "INSTRUCTOR", "ADMIN")
- Only visible when user can switch views (ADMIN or INSTRUCTOR)

## How It Works

### For Instructors

1. **Accessing the Feature:**
   - Look for the floating button in the bottom-right corner of the page (only visible if you're an instructor/admin)
   - The button shows "Student", "Instructor", and optionally "Admin" toggle options

2. **Switching to Student View:**
   - Click the "Student" button on the floating switcher
   - You're automatically taken to `/dashboard`
   - The header now shows "STUDENT" chip
   - All instructor-only features are hidden
   - You see courses as students would see them
   - You can verify:
     - Hidden submissions don't appear
     - Deadlines are (or aren't) displayed correctly
     - Student-only content displays properly

3. **Switching Back to Instructor View:**
   - Click the "Instructor" button on the floating switcher
   - You're automatically taken to `/dashboard`
   - The header now shows "INSTRUCTOR" chip
   - Instructor features (Module Library, course management) become visible again

4. **Your View Mode is Remembered:**
   - When you next log in, the view mode is restored
   - If you were in student view, you return in student view
   - If you were in instructor view, you return in instructor view

### For Admins

Admins have the same functionality as instructors but with an additional "Admin" option:
1. Can switch to STUDENT view
2. Can switch to INSTRUCTOR view
3. Can switch to ADMIN view

The same auto-navigation and persistence applies.

## Technical Implementation

### Files Modified

#### 1. `frontend/src/components/Layout.tsx`
**Key Changes:**
- Added `canSwitchViews` flag: `user?.role === 'ADMIN' || user?.role === 'INSTRUCTOR'`
- Modified viewMode initialization to support both ADMIN and INSTRUCTOR users
- Changed localStorage key based on role: `adminViewMode` vs `instructorViewMode`
- Added auto-navigation effect: When viewMode changes, navigate to `/dashboard`
- Updated feature visibility logic to consider the effective view mode for instructors
- Updated ViewModeSwitcher prop to pass `isInstructorSwitching` flag

**New State:**
```typescript
canSwitchViews: boolean // true for ADMIN and INSTRUCTOR
viewMode: 'student' | 'instructor' | 'admin'
effectiveViewMode: ViewMode // actual mode being used
```

**New Effects:**
```typescript
// Auto-navigate on view mode change
useEffect(() => {
  if (!canSwitchViews) return;
  navigate('/dashboard');
}, [viewMode, canSwitchViews, navigate]);
```

#### 2. `frontend/src/components/ViewModeSwitcher.tsx`
**Key Changes:**
- Added `isInstructorSwitching` prop to indicate if this is an instructor (vs admin)
- Conditionally hide the "Admin" button when `isInstructorSwitching={true}`
- Removed unused `useState` import

**New Props:**
```typescript
interface ViewModeSwitcherProps {
  currentMode: ViewMode;
  onChange: (mode: ViewMode) => void;
  isInstructorSwitching?: boolean; // Hide admin option for instructors
}
```

### Feature Visibility Logic

#### For Admins
- **showInstructorFeatures:** `true` when viewMode is 'instructor' or 'admin'
- **showStudentFeatures:** `true` when viewMode is 'student' or 'admin'

#### For Instructors
- **showInstructorFeatures:** `true` when viewMode is 'instructor' (not 'student')
- **showStudentFeatures:** `true` when viewMode is 'student'

## Navigation Behavior

### Safe Pages for Each Role

When switching views, the application navigates to `/dashboard` which:
- For STUDENT view: Shows only enrolled courses
- For INSTRUCTOR view: Shows managed courses and instructor controls
- For ADMIN view: Shows stats and management options

### Protected from Navigation Loops
- The Dashboard component handles both student and instructor views
- No role-specific redirects occur from dashboard
- User stays on dashboard regardless of view mode

## Use Cases

### Scenario 1: Verifying Hidden Submissions
**Steps:**
1. As instructor, create an assignment with submissions hidden
2. Click the floating button → Select "Student"
3. Navigate to the course (you should see assignments but no submissions)
4. Verify the feature works as expected
5. Switch back to "Instructor" to make adjustments

### Scenario 2: Testing Deadline Display
**Steps:**
1. As instructor, set a deadline on an assignment
2. Switch to "Student" view
3. Check if the deadline displays correctly
4. Check if it's formatted appropriately for students

### Scenario 3: Checking Course Visibility
**Steps:**
1. As instructor, create an unpublished course
2. Switch to "Student" view
3. Verify the course is NOT visible (students shouldn't see unpublished courses)
4. Switch back to "Instructor" and publish it
5. Switch to "Student" again
6. Verify the course IS now visible

## Role-Based Access Control

| Feature | ADMIN STUDENT | ADMIN INSTRUCTOR | ADMIN ADMIN | INSTRUCTOR STUDENT | INSTRUCTOR INSTRUCTOR |
|---------|---|---|---|---|---|
| View courses | ✓ | ✓ | ✓ | ✓ | ✓ |
| View assignments | ✓ | ✓ | ✓ | ✓ | ✓ |
| Manage enrollments | ✗ | ✓ | ✓ | ✗ | ✓ |
| Edit courses | ✗ | ✓ | ✓ | ✗ | ✓ |
| Module Library | ✗ | ✓ | ✓ | ✗ | ✓ |
| View mode switcher | ✓ | ✓ | ✓ | ✗ | ✓ |

## Browser Storage

### localStorage Keys
- `adminViewMode` - Stores ADMIN user's view preference
- `instructorViewMode` - Stores INSTRUCTOR user's view preference
- `auth-storage` - Existing auth store (not affected)

### Storage Format
```javascript
localStorage.getItem('instructorViewMode') // Returns: 'student' or 'instructor'
localStorage.getItem('adminViewMode') // Returns: 'student', 'instructor', or 'admin'
```

## Testing Checklist

### As an Instructor
- [ ] View mode switcher appears in bottom-right corner
- [ ] Can click between "Student" and "Instructor" buttons
- [ ] "Admin" button is NOT shown
- [ ] When switching to "Student", automatically navigate to dashboard
- [ ] "STUDENT" indicator shows in header
- [ ] Module Library button disappears
- [ ] When switching back to "Instructor", "INSTRUCTOR" shows in header
- [ ] Module Library button reappears
- [ ] View mode persists after page refresh
- [ ] View mode persists after logout/login

### As an Admin
- [ ] View mode switcher appears with all three options
- [ ] Can switch between Student, Instructor, and Admin
- [ ] Correct features appear for each mode
- [ ] "STUDENT", "INSTRUCTOR", or "ADMIN" chip shows in header
- [ ] All transitions include auto-navigation to dashboard

### Navigation Safety
- [ ] Switch to student view from course edit page → lands on dashboard (not stuck on edit page)
- [ ] Switch between views multiple times → always land on dashboard safely
- [ ] No errors in browser console during switching

## Troubleshooting

### Issue: View mode switcher not appearing
**Solution:**
- Verify your user role is INSTRUCTOR or ADMIN
- Check that you're logged in (should see your name in header)
- Refresh the page
- Clear browser cache if problem persists

### Issue: View mode doesn't persist
**Solution:**
- Check browser localStorage settings (not disabled)
- Verify localStorage size isn't full
- Try a different browser
- Clear localStorage and re-login

### Issue: Still seeing instructor features in student view
**Solution:**
- The changes might be cached
- Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
- Clear browser cache
- Check browser console for errors

### Issue: Automatic navigation not working
**Solution:**
- Verify you're using a supported browser (Chrome, Firefox, Safari, Edge)
- Check console for JavaScript errors
- Try a hard refresh
- Check that navigation/routing is working (try clicking dashboard button)

## Future Enhancements

Potential improvements for this feature:

1. **Remember Last View per Course:**
   - Store view mode per course so switching between courses remembers preference
   - Example: Last viewed Course A in student view, Course B in instructor view

2. **View Mode Indicator on Pages:**
   - Show a banner at top when not in natural view mode
   - "You're viewing as: STUDENT" (when instructor in student mode)

3. **Quick-Switch Views Per Course:**
   - Add a "Preview as Student" button on course pages
   - Automatically switch to student view and navigate to that course

4. **View Mode Analytics:**
   - Track how long instructors spend in student view
   - Log when instructors test course changes

5. **Selective Feature Hiding:**
   - Option to hide ONLY grading features while keeping other instructor features
   - Option to hide ONLY module editing while keeping viewing features

## Permissions & Security

- **View switching is permission-based:** Only users with INSTRUCTOR or ADMIN role
- **Features respect role:** Pages still check actual user role for API calls
- **localStorage is client-side only:** Switching views doesn't actually change your account role on server
- **No privileges escalation:** Cannot escalate from Student to Admin view without actual Admin role
- **Backend remains secure:** All API calls still validate user's real role

## Examples

### Example 1: Hidden Submissions Feature
```typescript
// This is what happens when view mode changes
// INSTRUCTOR (instructor view)
const isInstructor = user?.role === 'INSTRUCTOR' && viewMode === 'instructor'; // true
// User sees: Submission count, grade interface

// INSTRUCTOR (student view)
const isInstructor = user?.role === 'INSTRUCTOR' && viewMode === 'student'; // false
// User sees: NOT the submission interface (student-only view)
```

### Example 2: Dashboard Display
```typescript
// Dashboard automatically adapts to viewMode
if (!isInstructor) { // Student view
  // Show: Only enrolled courses
  // Show: Progress bars
  // Hide: Module management buttons
} else { // Instructor view
  // Show: Managed courses
  // Show: Student counts
  // Show: Module counts
  // Show: Management buttons
}
```

## Related Features

- **Role-Based Access Control** - Backend validates actual user role on API calls
- **Dashboard Component** - Automatically handles both views
- **Course Detail Page** - Shows different UI for student vs instructor
- **Module Library** - Only visible in instructor view
- **Enrollment Management** - Only accessible to instructors/admins

## Changelog

### Version 1.0 (Initial Implementation)
- ✅ Added view mode switching for INSTRUCTOR users
- ✅ Extended admin view mode switching
- ✅ Added auto-navigation on view change
- ✅ Added localStorage persistence per role
- ✅ Updated ViewModeSwitcher to hide admin option for instructors
- ✅ Added view mode indicator in header
- ✅ Restricted instructor view to student/instructor modes only

---

*Last Updated: December 2024*
*Status: Production Ready*
