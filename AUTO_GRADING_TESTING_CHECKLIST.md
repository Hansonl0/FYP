# Auto-Grading Configuration Testing Checklist

## Backend API Testing

### GET /api/assignments/:id/grading-config
- [ ] Returns empty config for new assignment
- [ ] Returns saved config for existing assignment
- [ ] Authorization check: only instructors/admins can access
- [ ] Returns 404 for non-existent assignment

### PUT /api/assignments/:id/grading-config
- [ ] Updates existing configuration
- [ ] Saves all fields: language, timeoutMs, referenceCode, etc.
- [ ] Validates rubric weights sum to 1.0
- [ ] Prevents saving with invalid data
- [ ] Returns 401 for non-instructors

### POST /api/assignments/:id/grading-config/toggle
- [ ] Enables auto-grading when disabled
- [ ] Disables auto-grading when enabled
- [ ] Persists state change
- [ ] Returns current state

### POST /api/assignments/:id/grading-config/rubrics
- [ ] Creates new rubric with correct data
- [ ] Assigns rubric ID
- [ ] Links to assignment
- [ ] Validates rubric type is valid
- [ ] Validates weight is 0-1

### DELETE /api/grading-config/rubrics/:id
- [ ] Deletes rubric and associated test cases
- [ ] Removes from database
- [ ] Returns 404 for non-existent rubric
- [ ] Authorization check

### POST /api/grading-config/rubrics/:id/test-cases
- [ ] Creates test case with all fields
- [ ] Stores input/output as JSON strings
- [ ] Links to rubric
- [ ] Validates required fields
- [ ] Handles timeout and weight fields

### DELETE /api/grading-config/test-cases/:id
- [ ] Removes test case from database
- [ ] Doesn't affect rubric or other tests
- [ ] Returns 404 for non-existent test case

### POST /api/assignments/:id/grading-config/validate
- [ ] Returns validation errors for invalid config
- [ ] Returns success for valid config
- [ ] Checks weights sum to 1.0
- [ ] Checks all rubrics have test cases (except MANUAL/CODE_ANALYSIS)
- [ ] Checks reference code exists

### POST /api/assignments/:id/grading-config/export
- [ ] Returns config as JSON
- [ ] Includes all rubrics and test cases
- [ ] Downloads with correct filename
- [ ] JSON is parseable

### POST /api/assignments/:id/grading-config/import
- [ ] Accepts JSON file upload
- [ ] Parses and validates JSON
- [ ] Creates rubrics and test cases
- [ ] Overwrites existing config
- [ ] Returns error for invalid JSON

## Frontend Component Testing

### AutoGradingConfig Component
- [ ] Loads on mount with existing config
- [ ] Shows empty state for new assignment
- [ ] Displays all form fields correctly

### Enable/Disable Auto-Grading
- [ ] Toggle switch visible
- [ ] Clicking toggles state
- [ ] State persists after save
- [ ] Save button is disabled when toggling

### Language Selection
- [ ] Dropdown shows all languages: JavaScript, TypeScript, Python, Java
- [ ] Selection updates on change
- [ ] Selected value persists after save

### Reference Code Input
- [ ] GitHub URL field visible
- [ ] Direct code textarea visible
- [ ] Can switch between modes
- [ ] Both modes save correctly

### Rubric Management
- [ ] "Add Rubric" button visible
- [ ] Dialog opens with form fields
- [ ] All rubric types available: TEST_SUITE, OUTPUT_MATCH, CODE_ANALYSIS, MANUAL
- [ ] Weight input accepts 0-1 values
- [ ] Max score input accepts positive numbers
- [ ] Rubric creates and appears in list
- [ ] Delete button removes rubric
- [ ] Rubric list shows count and type

### Test Case Management
- [ ] "Add Test Case" button visible in each rubric
- [ ] Test case dialog opens with all fields
- [ ] Input/output fields accept JSON
- [ ] Description field is optional
- [ ] Timeout field is optional
- [ ] Weight field is optional
- [ ] Hidden checkbox visible
- [ ] Test case creates and appears in list
- [ ] Delete button removes test case
- [ ] Test case list shows name and status

### Validation
- [ ] Shows error if weights don't sum to 1.0
- [ ] Shows error if rubric missing test cases (not MANUAL/CODE_ANALYSIS)
- [ ] Shows error if no reference code provided
- [ ] Shows error message for invalid JSON in inputs
- [ ] Error messages auto-dismiss after 3 seconds

### Import/Export
- [ ] Export button downloads JSON file
- [ ] Filename includes assignment ID
- [ ] Exported JSON is valid
- [ ] Import button accepts file upload
- [ ] Import from valid JSON creates config
- [ ] Import shows error for invalid JSON
- [ ] Imported config matches original

### Save Functionality
- [ ] Save button triggers API call
- [ ] Loading state shown during save
- [ ] Success message appears after save
- [ ] Success message auto-dismisses
- [ ] onSave callback called after save
- [ ] Form is disabled during save

### Error Handling
- [ ] API errors displayed to user
- [ ] Error messages are clear
- [ ] User can retry after error
- [ ] Buttons remain functional after error

## Integration Testing

### SubmissionManagement Page Integration
- [ ] "Configure Auto-Grading" button visible when assignment filtered
- [ ] Button opens dialog with AutoGradingConfig component
- [ ] Dialog displays assignment title
- [ ] Dialog is large enough for full configuration
- [ ] Closing dialog refreshes submission list
- [ ] Configuration changes reflect in submission display

### ManageModules Page Integration
- [ ] "Auto-Grade Config" button visible next to each assignment
- [ ] Button has correct icon and color
- [ ] Button opens dialog with AutoGradingConfig component
- [ ] Dialog displays assignment title
- [ ] Closing dialog refreshes module list
- [ ] Configuration persists in module view

### SubmissionDetail Page (if viewing)
- [ ] Shows if assignment has auto-grading enabled
- [ ] Displays auto-grading score separately from manual grade
- [ ] Shows test results if applicable
- [ ] Shows grading status (pending/running/completed)

## End-to-End Testing

### Complete Workflow: JavaScript Assignment
1. [ ] Create new assignment in course
2. [ ] Click "Auto-Grade Config" button
3. [ ] Enable auto-grading toggle
4. [ ] Select JavaScript language
5. [ ] Set timeout to 30000ms
6. [ ] Paste or provide reference code
7. [ ] Add "Output Correctness" rubric (0.8 weight, 80 points)
8. [ ] Add test case: "Basic" with input {"a": 5, "b": 3}, expected {value: 5}
9. [ ] Add "Code Quality" rubric (0.2 weight, 20 points, CODE_ANALYSIS type)
10. [ ] Save configuration
11. [ ] Verify configuration saved successfully
12. [ ] Navigate to submissions
13. [ ] Student submits code
14. [ ] Click "Run Auto-Grade"
15. [ ] Verify grading completes
16. [ ] Check results show test passed and score displayed

### Complete Workflow: Python Assignment
1. [ ] Create new assignment
2. [ ] Enable auto-grading for Python
3. [ ] Create multiple rubrics (at least 2)
4. [ ] Add test cases with edge cases
5. [ ] Add MANUAL rubric for documentation
6. [ ] Export configuration to JSON
7. [ ] Import same JSON to verify round-trip
8. [ ] Save and test with student submission

### Complete Workflow: Modification
1. [ ] Create and configure assignment
2. [ ] Run auto-grading on student submission (passes)
3. [ ] Modify configuration (add more test cases or rubric)
4. [ ] Save modified configuration
5. [ ] Run auto-grading again
6. [ ] Verify results reflect new configuration

## Language-Specific Testing

### JavaScript
- [ ] Configuration saves with language: "javascript"
- [ ] Reference code with ES6 syntax accepted
- [ ] Test cases with object inputs work
- [ ] Timeout handling works for infinite loops

### TypeScript
- [ ] Configuration saves with language: "typescript"
- [ ] TypeScript syntax in reference code accepted
- [ ] Type checking doesn't break tests

### Python
- [ ] Configuration saves with language: "python"
- [ ] Python 3 syntax supported
- [ ] Dictionary/list inputs/outputs work
- [ ] String formatting respected

### Java
- [ ] Configuration saves with language: "java"
- [ ] Multiple class definitions supported
- [ ] Test cases call correct methods
- [ ] Classpath and imports handled correctly

## Validation Testing

### Weight Validation
- [ ] Accepts 0.5 + 0.5 = 1.0 ✓
- [ ] Accepts 0.33 + 0.33 + 0.34 = 1.0 ✓
- [ ] Rejects 0.5 + 0.4 = 0.9 ✗
- [ ] Rejects 0.5 + 0.6 = 1.1 ✗
- [ ] Shows specific error message

### Test Case Validation
- [ ] Requires name for test case
- [ ] Requires input JSON for TEST_SUITE
- [ ] Requires expected output for TEST_SUITE
- [ ] Accepts valid JSON only
- [ ] Shows error for invalid JSON
- [ ] Timeout can be empty (uses default)
- [ ] Weight can be empty (auto-calculated)

### Configuration Validation
- [ ] Rejects if no rubric defined
- [ ] Rejects if TEST_SUITE rubric has no test cases
- [ ] Rejects if OUTPUT_MATCH rubric has no test cases
- [ ] Allows CODE_ANALYSIS rubric without test cases
- [ ] Allows MANUAL rubric without test cases
- [ ] Requires reference code or repo URL
- [ ] Rejects both empty (code AND repo)

## Performance Testing

### Load Test
- [ ] Component loads in < 2 seconds
- [ ] Dialog opens in < 1 second
- [ ] API responses within 500ms
- [ ] Save operation completes in < 3 seconds

### Large Configuration
- [ ] Handles 10+ rubrics
- [ ] Handles 100+ test cases
- [ ] UI remains responsive with large data
- [ ] Export/import works with large JSON

## Security Testing

### Authorization
- [ ] Students cannot access configuration UI
- [ ] Students cannot modify configuration via API
- [ ] Instructors can only access own courses
- [ ] Admins can access all configurations

### Input Validation
- [ ] Rejects invalid assignment ID
- [ ] Rejects SQL injection in test names
- [ ] Rejects XSS in test descriptions
- [ ] Sanitizes code input

### Data Protection
- [ ] Reference code not exposed to students
- [ ] Hidden test cases not visible in UI
- [ ] Configuration not cached insecurely

## Browser Compatibility Testing

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile browsers (iOS Safari, Chrome Mobile)

## Accessibility Testing

- [ ] Form labels linked to inputs
- [ ] Keyboard navigation works
- [ ] Tab order logical
- [ ] Error messages announced to screen readers
- [ ] Buttons have clear labels
- [ ] Dialog has focus management
- [ ] Colors not used alone to indicate status

## Documentation Testing

- [ ] INSTRUCTOR_AUTO_GRADING_GUIDE.md is complete
- [ ] All features documented with examples
- [ ] FAQ covers common issues
- [ ] Best practices section provided
- [ ] Configuration examples work when followed

## Known Issues / Edge Cases

- [ ] Handling of circular JSON references
- [ ] Very large code files (>1MB)
- [ ] Unicode characters in test names
- [ ] Rapid successive saves
- [ ] Network timeout during save
- [ ] Browser refresh during dialog
- [ ] Delete rubric with pending grade

---

## Sign-Off

- [ ] All critical tests passed
- [ ] All major tests passed
- [ ] Known issues documented
- [ ] No blocking issues remaining
- [ ] Ready for production deployment

**Tested by:** ___________________
**Date:** ___________________
**Environment:** ___________________
