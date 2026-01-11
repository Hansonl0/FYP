# Auto-Grading System - Testing Guide

**Status:** Ready for Testing  
**Date:** 2026-01-11  
**Branch:** `feature/auto-grading-system`

---

## 🎯 What's Been Implemented

✅ **Database Schema** - 3 new models for grading  
✅ **Grading Service** - Core orchestration with safety mechanisms  
✅ **API Routes** - 10 endpoints for rubrics and grading  
✅ **Instructor UI** - Rubric builder with test case management  
✅ **Student UI** - Auto-grade results viewer  
✅ **Feature Flags** - Global and per-assignment toggles  

---

## 🚀 Quick Start

### 1. Start the Backend

```powershell
cd backend
npm run dev
# Should start on http://localhost:3000
```

### 2. Start the Frontend

```powershell
cd frontend
npm run dev
# Should start on http://localhost:5173
```

### 3. Verify Database Migration

```powershell
cd backend
npx prisma migrate status
# Should show: Database is up to date
```

---

## 📝 Test Scenario: Triangle Assignment

### Step 1: Login as Instructor

1. Navigate to `http://localhost:5173`
2. Login with instructor account
3. You should see the dashboard

### Step 2: Create Assignment (if needed)

1. Navigate to a course
2. Go to "Manage Modules & Assignments"
3. Create a module (if none exist)
4. Create assignment:
   - **Title:** "Print Triangle Pattern"
   - **Description:** "Write code to print a triangle with 5 rows using asterisks"
   - **Language:** python
   - **Skeleton Code:**
     ```python
     # Write your code here to print:
     # *
     # **
     # ***
     # ****
     # *****
     ```

### Step 3: Configure Auto-Grading ⭐ NEW

1. After creating assignment, note the assignment ID from the URL
2. Navigate to: `/assignments/{assignment-id}/rubrics`
   - OR add a "Setup Auto-Grading" button to assignment detail page

3. **Enable Auto-Grading:**
   - Toggle the switch at the top: "Auto-Grading Enabled"

4. **Create Rubric:**
   - Click "Add Grading Rubric"
   - **Type:** Output Matching
   - **Name:** "Triangle Output Correctness"
   - **Description:** "Verifies the triangle is printed correctly"
   - **Weight:** 1.0 (100%)
   - **Max Score:** 100
   - Click "Create"

5. **Add Test Case:**
   - Find your rubric card
   - Click "Add Test" button
   - **Test Name:** "5-row triangle"
   - **Description:** "Should print 5 rows with increasing asterisks"
   - **Expected Output:**
     ```
     *
     **
     ***
     ****
     *****
     ```
   - **Timeout:** 5000 ms
   - **Weight:** 1.0
   - **Hidden:** No
   - Click "Add Test Case"

6. **Verify:**
   - You should see 1 rubric with 1 test case
   - Auto-grading should be enabled

### Step 4: Submit as Student

1. Logout and login as a student
2. Navigate to the assignment
3. Submit a repository URL (any GitHub repo for now)
   - Since we're using simulated grading, the actual repo doesn't matter for MVP
4. Note the submission ID from the response

### Step 5: Trigger Auto-Grading (Manual for MVP)

**Using API directly (for testing):**

```powershell
# Replace {submission-id} with actual ID
curl -X POST http://localhost:3000/api/submissions/{submission-id}/grade-auto `
  -H "Authorization: Bearer {your-token}" `
  -H "Content-Type: application/json"
```

**OR via Browser Console:**

```javascript
// Get your auth token from localStorage
const token = JSON.parse(localStorage.getItem('auth-storage')).state.token;

// Trigger grading
fetch('http://localhost:3000/api/submissions/{submission-id}/grade-auto', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(console.log);
```

### Step 6: View Results ⭐ NEW

1. Navigate to: `/submissions/{submission-id}/results`
2. You should see:
   - Overall score (percentage)
   - Grading status badge
   - Detailed feedback in markdown
   - Rubric breakdown with pass/fail indicators
   - Test case results

**Expected Output (simulated grading):**
- Random score between 0-100% (70% pass rate)
- Feedback showing which tests passed/failed
- Status: COMPLETED

---

## 🧪 Test Checklist

### Backend Tests

- [ ] GET `/api/assignments/:id/rubrics` - List rubrics
- [ ] POST `/api/assignments/:id/rubrics` - Create rubric
- [ ] POST `/api/rubrics/:id/test-cases` - Add test case
- [ ] DELETE `/api/rubrics/:id` - Delete rubric
- [ ] PUT `/api/assignments/:id/auto-grading` - Toggle auto-grading
- [ ] POST `/api/submissions/:id/grade-auto` - Trigger grading
- [ ] GET `/api/submissions/:id/grading-results` - Get results
- [ ] Grading service executes without errors
- [ ] Results are saved to database

### Frontend Tests

- [ ] Rubric Builder page loads
- [ ] Can create rubric with test cases
- [ ] Can toggle auto-grading on/off
- [ ] Can delete rubrics and test cases
- [ ] Grading Results page loads
- [ ] Shows correct score and status
- [ ] Displays feedback in markdown
- [ ] Shows rubric breakdown

### Integration Tests

- [ ] Create rubric → Add test case → Enable auto-grading
- [ ] Submit assignment → Trigger grading → View results
- [ ] Verify scores saved to database
- [ ] Student can only see their own results
- [ ] Instructor can see all results

---

## 📊 Database Verification

```powershell
# Check rubrics
psql -U username -d codespace_lms
SELECT * FROM "GradingRubric";

# Check test cases
SELECT * FROM "TestCase";

# Check grading results
SELECT * FROM "GradingResult";

# Check submission auto-grades
SELECT id, "autoGradeScore", "gradingStatus" FROM "AssignmentSubmission";
```

---

## 🐛 Troubleshooting

### Error: "Auto-grading globally disabled"

**Solution:** Check backend `.env` file:
```
ENABLE_AUTO_GRADING=true
```
Or remove the line entirely (defaults to true).

### Error: "No rubrics configured"

**Solution:** Create at least one rubric before triggering grading.

### Error: "Assignment auto-grading disabled"

**Solution:** Toggle the switch in RubricBuilder to enable.

### Frontend route not found

**Solution:** Verify routes in `App.tsx`:
- `/assignments/:assignmentId/rubrics` → RubricBuilder
- `/submissions/:submissionId/results` → GradingResults

### API returns 401 Unauthorized

**Solution:** Make sure you're logged in and token is valid.

---

## 🎨 UI Screenshots to Verify

1. **Rubric Builder Page:**
   - Header with "Auto-Grading Setup"
   - Assignment card with toggle switch
   - "Add Grading Rubric" button
   - Rubric cards with test cases
   - Dialogs for creating rubrics and test cases

2. **Grading Results Page:**
   - Overall score card with status
   - Feedback section with markdown
   - Detailed results by rubric
   - Test case list with indicators

---

## 📈 Expected Behavior

### For OUTPUT_MATCH Rubrics:

1. Creates rubric with test cases
2. When grading triggered:
   - Status changes to RUNNING
   - Grading service processes each test case
   - **Currently:** Simulated 70% pass rate (random)
   - **Future:** Real code execution in Docker
3. Results saved to database
4. Status changes to COMPLETED
5. Score calculated as weighted average
6. Feedback generated in markdown

### For Students:

- Can view their own results
- Cannot see hidden test cases (until after deadline)
- See clear pass/fail indicators
- Get detailed feedback per rubric

### For Instructors:

- Can configure rubrics and test cases
- Can toggle auto-grading on/off
- Can manually trigger grading
- Can view all student results
- See hidden test cases

---

## 🚀 Next Steps After Testing

If tests pass:

1. **Merge to master:**
   ```powershell
   git checkout master
   git merge feature/auto-grading-system
   ```

2. **Add "Setup Auto-Grading" buttons:**
   - Assignment detail page
   - Assignment list (instructor view)
   - Submission list (with "Grade Now" button)

3. **Implement auto-trigger on submission:**
   - When student submits, automatically call grading service
   - Add to assignment submission handler

4. **Phase 2 - Real Code Execution:**
   - Docker sandbox setup
   - Python code runner
   - Actual output comparison

---

## 📝 Notes

**Current Limitations (MVP):**
- ✅ Grading is simulated (random 70% pass rate)
- ✅ No actual code execution (requires Docker)
- ✅ Must manually trigger grading via API
- ✅ Basic UI (no advanced features)

**What's Working:**
- ✅ Complete database schema
- ✅ Full API with permissions
- ✅ Instructor rubric management
- ✅ Student results viewing
- ✅ Score calculation and feedback
- ✅ Feature flags and safety mechanisms
- ✅ Existing features unchanged

---

## ✅ Success Criteria

The MVP is successful if:

1. ✅ Instructor can create rubrics with test cases
2. ✅ Instructor can toggle auto-grading on/off
3. ✅ Grading can be triggered (manually for MVP)
4. ✅ Scores are calculated and saved
5. ✅ Students can view their results
6. ✅ Feedback is displayed properly
7. ✅ No existing features broken
8. ✅ Can be disabled instantly if needed

---

## 🎯 Demo Script

**5-Minute Demo:**

1. **Show existing features still work** (30 sec)
   - Course creation, assignments, submission

2. **Configure auto-grading** (2 min)
   - Navigate to rubric builder
   - Create OUTPUT_MATCH rubric
   - Add test case with expected output
   - Enable auto-grading

3. **Trigger grading** (1 min)
   - Submit as student
   - Trigger via API/console
   - Show RUNNING status

4. **View results** (1.5 min)
   - Navigate to results page
   - Show score, feedback, rubric breakdown
   - Show test case results
   - Highlight markdown feedback

**Total:** ~5 minutes

---

**Ready to test!** 🚀

Start with the backend, then frontend, then try the full workflow.
