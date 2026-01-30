# Quick Start Testing Guide - Auto-Grading Configuration

## Overview

This guide provides a quick reference for testing the auto-grading configuration feature that has just been implemented. The feature is complete and ready for comprehensive testing.

## What Was Just Completed

✅ **Backend Implementation**
- Grading configuration service (415 lines)
- 10 API endpoints for CRUD operations
- Full validation logic
- Routes registered in app

✅ **Frontend Implementation**
- AutoGradingConfig React component (735 lines)
- Full UI with dialogs and forms
- Import/export functionality
- Real-time validation

✅ **UI Integration**
- Added to SubmissionManagement page
- Added to ManageModules page
- Dialog-based configuration
- Proper state management

✅ **Documentation**
- Instructor guide with examples
- Technical integration guide
- Testing checklist
- Feature summary

## Quick Testing Checklist

### 1. Backend API - Basic Functionality (5 minutes)

**Test:** API endpoints are accessible and working

```bash
# Test assignment exists
curl http://localhost:3000/api/assignments/[assignmentId]

# Test get config (empty for new assignment)
curl http://localhost:3000/api/assignments/[assignmentId]/grading-config

# Expected: Returns 200 with empty or existing config
```

### 2. Frontend Component - Component Loads (2 minutes)

**Test:** AutoGradingConfig component displays correctly

1. Open browser DevTools (F12)
2. Navigate to Submission Management page
3. Select an assignment from filter
4. Click "Configure Auto-Grading" button
5. **Expected:** Dialog opens with configuration form

### 3. Frontend UI - Enable Toggle (2 minutes)

**Test:** Enable/disable toggle works

1. In configuration dialog, click the enable toggle
2. **Expected:** Toggle switches on/off smoothly

### 4. Frontend UI - Add Rubric (3 minutes)

**Test:** Rubric creation works

1. Click "Add Rubric" button
2. Fill in form:
   - Name: "Output Correctness"
   - Type: "TEST_SUITE"
   - Weight: 0.8
   - Max Score: 80
3. Click "Create Rubric"
4. **Expected:** Rubric appears in list

### 5. Frontend UI - Add Test Case (5 minutes)

**Test:** Test case creation works

1. In the rubric, click "Add Test Case"
2. Fill in form:
   - Name: "Basic test"
   - Input: `{"a": 5, "b": 3}`
   - Expected Output: `5`
3. Click "Add Test Case"
4. **Expected:** Test case appears in rubric

### 6. Frontend Validation - Weight Check (2 minutes)

**Test:** Weight validation works

1. Add second rubric with weight 0.5
2. First rubric still has weight 0.8
3. Try to save
4. **Expected:** Error message "Weights must sum to 1.0"

### 7. Frontend Validation - Fix Weight (2 minutes)

**Test:** Weight can be corrected

1. Change first rubric weight to 0.5
2. Change second rubric weight to 0.5
3. Try to save again
4. **Expected:** Should proceed to next validation

### 8. Backend Validation - Reference Code (3 minutes)

**Test:** Reference code is required

1. Without adding reference code, try to save
2. **Expected:** Error about missing reference code

### 9. Frontend - Add Reference Code (2 minutes)

**Test:** Reference code input works

1. Click on "Direct Code" tab
2. Paste JavaScript code:
   ```javascript
   function max(a, b) {
     return a > b ? a : b;
   }
   ```
3. Try to save again
4. **Expected:** Should save successfully

### 10. Success Message (2 minutes)

**Test:** Success confirmation appears

1. After successful save, look for success message
2. **Expected:** Green success message appears and dismisses after 3 seconds

### 11. Data Persistence (2 minutes)

**Test:** Configuration is saved

1. Close the dialog
2. Reopen "Configure Auto-Grading"
3. **Expected:** All configuration is still there

### 12. Export/Import (5 minutes)

**Test:** Configuration can be exported and imported

1. Click "Export Configuration"
2. File downloads as JSON
3. Delete the rubrics
4. Click "Import Configuration"
5. Select the downloaded file
6. **Expected:** Configuration is restored

## Total Testing Time: ~40 minutes

## What to Look For

### ✓ Success Indicators
- No JavaScript console errors
- API responses are quick (< 1 second)
- Dialogs open/close smoothly
- Form inputs work as expected
- Validation messages are clear
- Data persists after save
- Export creates valid JSON file
- Import restores configuration

### ✗ Issues to Watch For
- Console errors (F12 → Console tab)
- Slow API responses
- Dialog not opening
- Form fields not updating
- Validation not working
- Data not saving
- Export file not downloading
- Import failing

## Detailed Testing (Optional)

For more comprehensive testing, refer to:
- `AUTO_GRADING_TESTING_CHECKLIST.md` - Full test suite
- `INSTRUCTOR_AUTO_GRADING_GUIDE.md` - User workflows
- `AUTO_GRADING_CONFIG_INTEGRATION.md` - Technical details

## Known Information

### Files Created/Modified

**Backend:**
- `backend/src/services/grading-config.service.ts` (NEW)
- `backend/src/routes/grading-config.routes.ts` (NEW)
- `backend/src/index.ts` (MODIFIED - added route registration)

**Frontend:**
- `frontend/src/components/AutoGradingConfig.tsx` (NEW)
- `frontend/src/pages/instructor/SubmissionManagement.tsx` (MODIFIED)
- `frontend/src/pages/instructor/ManageModules.tsx` (MODIFIED)

**Documentation:**
- `INSTRUCTOR_AUTO_GRADING_GUIDE.md` (NEW)
- `AUTO_GRADING_CONFIG_INTEGRATION.md` (NEW)
- `AUTO_GRADING_TESTING_CHECKLIST.md` (NEW)
- `AUTO_GRADING_CONFIG_FEATURE_SUMMARY.md` (NEW)

### Git Commits

Three commits made to `feature/auto-grading-system` branch:

1. Integration commit (3f161f9)
2. Documentation commit (def014f)
3. Summary commit (ffd7876)

## Troubleshooting

### Dialog won't open
- Check browser console for errors
- Verify assignment ID is correct
- Ensure you're logged in as instructor

### API calls failing
- Check backend is running on port 3000
- Verify database connection
- Check network tab in DevTools

### Configuration won't save
- Check validation errors in dialog
- Verify weights sum to 1.0
- Ensure reference code is provided

### Component not appearing
- Hard refresh browser (Ctrl+Shift+R)
- Clear browser cache
- Rebuild frontend if needed

## Next Steps

After completing this quick test:

1. **Run full test suite** from AUTO_GRADING_TESTING_CHECKLIST.md
2. **Test with different languages** (JavaScript, Python, Java)
3. **Test full workflow** with student submission
4. **Security testing** with instructor/student permissions
5. **Performance testing** with many rubrics/test cases
6. **Production deployment** when tests pass

## Support

- Read documentation files in order: Summary → Integration → Guide
- Check testing checklist for specific test procedures
- Review git commits for what was changed
- Check inline code comments for implementation details

---

**Ready to Test:** Yes ✓
**Estimated Time:** 40 minutes for quick test + detailed testing for comprehensive coverage
**Status:** Complete and awaiting testing
