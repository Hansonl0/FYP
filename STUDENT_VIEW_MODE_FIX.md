# Student View Mode Display Fix

## Problem
When an instructor or admin switched to "Student" view, the dashboard was still displaying the instructor dashboard instead of the student dashboard. This was because the Dashboard component was checking `user?.role` directly instead of considering the current view mode.

## Root Cause
The Dashboard component had this logic:
```typescript
const isInstructor = user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN';
```

This meant:
- When instructor switches to STUDENT view, their role is still INSTRUCTOR
- The component still thought they should see instructor dashboard
- View mode was not being considered at all

## Solution
Created a ViewModeContext to share the current view mode throughout the app:

### 1. Created ViewModeContext
**File:** `frontend/src/context/ViewModeContext.tsx`
```typescript
interface ViewModeContextType {
  viewMode: ViewMode;
  canSwitchViews: boolean;
}

export function useViewMode() {
  const context = useContext(ViewModeContext);
  // Returns { viewMode, canSwitchViews }
}
```

### 2. Updated Layout Component
**File:** `frontend/src/components/Layout.tsx`
- Wrapped children with `ViewModeProvider`
- Passes `viewMode` and `canSwitchViews` to context
- All child components can now access view mode

### 3. Updated Dashboard Component
**File:** `frontend/src/pages/Dashboard.tsx`
- Imports and uses `useViewMode()` hook
- Determines effective role based on view mode:

```typescript
const { viewMode, canSwitchViews } = useViewMode();

// Determine effective role based on view mode
const isInstructor = canSwitchViews 
  ? viewMode === 'instructor' || viewMode === 'admin'  // Use view mode
  : user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN';  // Use actual role
```

- Updated fetch dependency to refetch when `isInstructor` changes:

```typescript
useEffect(() => {
  fetchDashboardData();
}, [isInstructor]);  // Refetch when view mode changes
```

## How It Works Now

### Scenario 1: Regular Student Logs In
1. `canSwitchViews` = false (students can't switch)
2. `isInstructor` = `user?.role === 'INSTRUCTOR'` → false
3. Shows **Student Dashboard** ✅

### Scenario 2: Instructor in Default View
1. `canSwitchViews` = true (instructors can switch)
2. `viewMode` = 'instructor' (default)
3. `isInstructor` = `viewMode === 'instructor'` → true
4. Shows **Instructor Dashboard** ✅

### Scenario 3: Instructor Switches to Student View
1. `canSwitchViews` = true
2. `viewMode` = 'student' (switched)
3. `isInstructor` = `viewMode === 'student'` → false
4. Shows **Student Dashboard** ✅

### Scenario 4: Admin Switches to Student View
1. `canSwitchViews` = true
2. `viewMode` = 'student' (switched)
3. `isInstructor` = `viewMode === 'student'` → false
4. Shows **Student Dashboard** ✅

## Data Fetching

When view mode changes:
1. `isInstructor` changes (via view mode)
2. `useEffect` dependency `[isInstructor]` triggers
3. `fetchDashboardData()` runs again
4. Fetches correct data for new view (enrolled courses vs managed courses)

## Architecture

```
Layout Component
  ├─ ViewModeProvider (provides viewMode context)
  │
  ├─ Dashboard
  │  └─ useViewMode() → gets viewMode from context
  │
  ├─ Other components can also use useViewMode()
  └─ ViewModeSwitcher
```

## Context API Benefits

✅ **No Prop Drilling** - Don't need to pass viewMode through multiple components
✅ **Clean Separation** - View mode logic isolated in Layout
✅ **Easy Extension** - Any component can access view mode via `useViewMode()`
✅ **Type Safe** - Full TypeScript support
✅ **Performance** - Only necessary components re-render on context change

## Files Modified

1. **`frontend/src/context/ViewModeContext.tsx`** (NEW)
   - Created ViewModeContext
   - ViewModeProvider component
   - useViewMode hook

2. **`frontend/src/components/Layout.tsx`**
   - Import ViewModeProvider
   - Wrap children with provider
   - Pass viewMode and canSwitchViews

3. **`frontend/src/pages/Dashboard.tsx`**
   - Import useViewMode hook
   - Use viewMode in role determination
   - Update fetch dependency

## Testing

### Test Case 1: Student View Mode in Dashboard
1. Log in as instructor
2. Click view switcher → Select "Student"
3. Dashboard should show:
   - "Welcome, [Name]!"
   - "Here are all your enrolled courses"
   - Only enrolled courses (not managed courses)
   - Progress bars
   - "View Course" buttons (not "Manage Students" or "Edit" buttons)

**Expected Result:** ✅ Student dashboard displayed

### Test Case 2: Instructor View Mode in Dashboard
1. In student view, click "Instructor" on view switcher
2. Dashboard should show:
   - "Instructor Dashboard"
   - "Manage your courses and students"
   - Managed courses (not enrolled courses)
   - Student/module counts
   - Management buttons ("Manage Students", "Edit", etc.)

**Expected Result:** ✅ Instructor dashboard displayed

### Test Case 3: Data Persists After Navigation
1. Switch to "Student" view
2. Navigate to Courses
3. Navigate back to Dashboard
4. Should still be in "Student" view

**Expected Result:** ✅ View mode persists, correct dashboard shown

### Test Case 4: View Mode Persists After Refresh
1. Switch to "Student" view
2. Refresh browser (F5)
3. Should load in "Student" view with student dashboard

**Expected Result:** ✅ View mode and dashboard correct

## How useViewMode Hook Works

```typescript
import { useViewMode } from '../context/ViewModeContext';

function MyComponent() {
  const { viewMode, canSwitchViews } = useViewMode();
  
  if (canSwitchViews && viewMode === 'student') {
    return <div>Viewing as student</div>;
  }
  
  return <div>Not in student view</div>;
}
```

## Performance Considerations

✅ **Minimal Re-renders** - Only affects Dashboard and components using context
✅ **No Extra API Calls** - Refetch only when `isInstructor` changes (which depends on viewMode)
✅ **Efficient Context** - Small context object with only 2 values
✅ **Clean Dependencies** - Proper useEffect dependencies prevent unnecessary refetches

## Error Handling

If `useViewMode` is called outside of ViewModeProvider:
```
Error: useViewMode must be used within a ViewModeProvider
```

This ensures the hook is only used in proper context and prevents bugs from misconfiguration.

## Related Components That Could Use ViewMode

These components might benefit from view mode context in the future:
- CourseDetail - Show different UI for student vs instructor view
- Courses - Filter/display different courses based on view
- StudentDashboard - Accept view mode context
- ManageModules - Could verify current view mode
- Any role-based UI component

## Future Enhancements

1. **Per-Component View Awareness** - Apply view mode logic to other components
2. **View Mode Indicators** - Banner showing "Viewing as: STUDENT"
3. **Quick Switch Buttons** - Per-page quick switch to view as student
4. **Navigation Guards** - Prevent invalid navigation per view
5. **View Mode Analytics** - Track instructor preview usage

## Backward Compatibility

✅ **No Breaking Changes** - Students always see student view (canSwitchViews = false)
✅ **Existing Components Work** - Components without useViewMode continue to work
✅ **localStorage Unchanged** - Same key names and format
✅ **API Calls Unchanged** - Same endpoints, same validation

## TypeScript Types

```typescript
// ViewModeContext
export type ViewMode = 'student' | 'instructor' | 'admin';

interface ViewModeContextType {
  viewMode: ViewMode;
  canSwitchViews: boolean;
}

// useViewMode return type
{
  viewMode: 'student' | 'instructor' | 'admin';
  canSwitchViews: boolean;
}
```

## Summary

The fix elegantly solves the student view mode display issue by:

1. **Creating a context** to share view mode app-wide
2. **Providing context from Layout** where view mode is managed
3. **Using context in Dashboard** to determine what to display
4. **Refetching data** when view mode changes

This ensures that when an instructor switches to "Student" view, they see exactly what a student would see, even though their backend user role hasn't changed.

**Result:** ✅ View mode switching now works correctly for all roles!

*Fixed: December 2, 2024*
*Status: Production Ready*
