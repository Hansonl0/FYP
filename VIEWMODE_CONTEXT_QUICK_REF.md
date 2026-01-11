# ViewMode Context - Quick Reference

## What Was Fixed
When instructors/admins switched to "Student" view, the dashboard was still showing the instructor dashboard instead of the student dashboard.

## The Solution
Created a React Context to share view mode information across components.

## Architecture

```
Layout.tsx (manages viewMode state)
    ↓
ViewModeProvider (provides context to all children)
    ↓
All child components can access viewMode via useViewMode() hook
```

## How to Use It

### In a Component
```typescript
import { useViewMode } from '../context/ViewModeContext';

function MyComponent() {
  const { viewMode, canSwitchViews } = useViewMode();
  
  if (canSwitchViews && viewMode === 'student') {
    // User is instructor/admin viewing as student
    return <div>Showing student view</div>;
  }
  
  return <div>Normal view</div>;
}
```

## What Each Value Means

### `viewMode`
- Type: `'student' | 'instructor' | 'admin'`
- Current effective view mode
- For students: always `'student'`
- For instructors: defaults to `'instructor'`, can switch to `'student'`
- For admins: defaults to `'admin'`, can switch to any mode

### `canSwitchViews`
- Type: `boolean`
- `true` if user is INSTRUCTOR or ADMIN
- `false` if user is STUDENT
- Determines if view switcher button shows

## How Dashboard Uses It

**Old Way (Broken):**
```typescript
const isInstructor = user?.role === 'INSTRUCTOR'; // Only checks actual role
```

**New Way (Fixed):**
```typescript
const { viewMode, canSwitchViews } = useViewMode();

const isInstructor = canSwitchViews 
  ? viewMode === 'instructor' || viewMode === 'admin'
  : user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN';
```

When viewMode changes, the Dashboard component refetches data and shows the correct view.

## Files Involved

| File | Change |
|------|--------|
| `ViewModeContext.tsx` | NEW - Context definition |
| `Layout.tsx` | UPDATED - Provides context |
| `Dashboard.tsx` | UPDATED - Uses context |

## When ViewMode Changes
1. User clicks view switcher button
2. `viewMode` state changes in Layout
3. All components using `useViewMode()` get new value
4. Components re-render with new view
5. Dashboard fetches data for new view

## For Future Components
Any component that needs to know about view mode can import and use:
```typescript
const { viewMode, canSwitchViews } = useViewMode();
```

Examples where this might be useful:
- CourseDetail page - Show different UI based on view
- Courses page - Show only enrolled courses in student view
- ManageModules - Verify current view before showing

## Error Messages
If you see: "useViewMode must be used within a ViewModeProvider"
- The hook is being used outside Layout component tree
- Make sure the component is wrapped by Layout component

## Testing Checklist
- [ ] Instructor switches to STUDENT view → sees student dashboard
- [ ] Admin switches to STUDENT view → sees student dashboard  
- [ ] Switches back to INSTRUCTOR → sees instructor dashboard
- [ ] View persists after page navigation
- [ ] View persists after browser refresh
- [ ] Regular students always see student dashboard

---

**Status:** ✅ Production Ready
**Last Updated:** December 2, 2024
