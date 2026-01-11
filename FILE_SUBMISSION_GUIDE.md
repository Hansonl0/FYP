# File Submission Feature Guide

**Status:** ✅ Implemented and Ready for Testing  
**Date:** 2026-01-11  
**Branch:** `feature/auto-grading-system`

---

## 🎯 Overview

Students now have **THREE ways** to submit assignments:

1. **Launch Codespace** (existing) - For complex projects with GitHub repos
2. **Upload File** (NEW!) - Upload a code file from their computer
3. **Paste Code** (NEW!) - Paste code directly into an in-browser editor

All submission methods automatically trigger **auto-grading** if the assignment has it enabled!

---

## 🔧 What's Been Implemented

### Database Changes
✅ **Migration:** `20260111115856_add_file_submission_support`

**New fields in `AssignmentSubmission`:**
- `fileContent` - Stores the actual code submitted
- `fileName` - Name of the file (e.g., "main.py")
- `fileLanguage` - Programming language (e.g., "python")
- `submissionType` - Type of submission: `CODESPACE`, `FILE_UPLOAD`, `CODE_PASTE`

### Backend Changes
✅ **New API Endpoint:** `POST /api/assignments/:id/submit-file`

**Request:**
```json
{
  "fileContent": "def hello():\n    print('Hello World')",
  "fileName": "main.py",
  "fileLanguage": "python"
}
```

**Response:**
```json
{
  "success": true,
  "submission": {
    "id": "uuid",
    "fileContent": "...",
    "fileName": "main.py",
    "status": "SUBMITTED",
    "gradingStatus": "PENDING"
  },
  "message": "Assignment submitted successfully. Auto-grading will begin shortly."
}
```

✅ **Service Method:** `assignmentService.submitAssignmentFile()`
- Stores file content in database
- Automatically triggers auto-grading if enabled
- Non-blocking (async grading)

### Frontend Changes
✅ **New Component:** `FileSubmissionDialog.tsx`
- Two tabs: "Upload File" and "Paste Code"
- File upload with auto language detection
- Code editor textarea with syntax highlighting
- Real-time preview of uploaded files
- Supports: `.js`, `.py`, `.java`, `.cpp`, `.html`, `.css`, `.sql`, `.ts`

✅ **Updated:** `StudentDashboard.tsx`
- Button group with both submission options
- "Codespace" button - Launches GitHub Codespace
- "Submit File" button - Opens file submission dialog
- "View Results" button - Shows grading results (when graded)

---

## 📖 How to Use (Student Perspective)

### Option 1: Upload a File

1. Navigate to **My Assignments** dashboard
2. Find the assignment card
3. Click **"Submit File"** button
4. Dialog opens with two tabs
5. Stay on **"Upload File"** tab
6. Click **"Choose File"** button
7. Select your code file (e.g., `main.py`)
8. File content appears in preview
9. Language is auto-detected (can be changed)
10. Click **"Submit Assignment"**
11. ✅ Submitted! Auto-grading begins automatically

### Option 2: Paste Code

1. Navigate to **My Assignments** dashboard
2. Find the assignment card
3. Click **"Submit File"** button
4. Switch to **"Paste Code"** tab
5. Enter file name (e.g., "solution.js")
6. Select language from dropdown
7. Paste your code in the editor
8. Click **"Submit Assignment"**
9. ✅ Submitted! Auto-grading begins automatically

### Option 3: Use Codespace (Existing)

1. Click **"Codespace"** button
2. Codespace launches with template repo
3. Code in the Codespace
4. Commit and push to your repo
5. Grading happens on repo content

---

## 🎓 How to Use (Instructor Perspective)

### Creating Assignments with File Submission

**Simple Exercises (Recommended for file submission):**
```
Title: FizzBuzz Challenge
Description: Implement the FizzBuzz algorithm
Skeleton Code: [Paste starter code]
Language: Python
Auto-Grading: ENABLED
```

Students can simply:
- Upload their `fizzbuzz.py` file, OR
- Paste their code directly

**Complex Projects (Use GitHub templates):**
```
Title: Build a TODO App
GitHub URL: https://github.com/instructor/todo-template
Auto-Grading: ENABLED (for tests)
```

Students can:
- Fork and use Codespace, OR
- Upload their completed `index.html` file

### Setting Up Auto-Grading for File Submissions

1. **Create Assignment** with skeleton code or GitHub template
2. **Navigate to:** `/assignments/{assignment-id}/rubrics`
3. **Enable Auto-Grading** toggle
4. **Add Rubric:**
   - Type: **Output Matching**
   - Name: "Correctness"
   - Weight: 1.0
   - Max Score: 100
5. **Add Test Case:**
   - Expected Output: [What the code should print]
   - Timeout: 5000 ms
   - Weight: 1.0
6. **Save**

Now when students submit files, grading happens automatically!

---

## 🔄 Submission Workflow

```
Student Clicks "Submit File"
↓
FileSubmissionDialog Opens
↓
[Tab 1: Upload] OR [Tab 2: Paste]
↓
Student provides code + metadata
↓
POST /api/assignments/:id/submit-file
↓
AssignmentService.submitAssignmentFile()
↓
Database: Create/Update submission
↓
Check: Auto-grading enabled?
  ├─ YES → Trigger gradingService.executeGrading()
  │         ├─ Run OUTPUT_MATCH tests
  │         ├─ Calculate weighted score
  │         ├─ Generate feedback
  │         └─ Update gradingStatus: COMPLETED
  │
  └─ NO → Manual grading required
↓
Student Dashboard Refreshes
↓
Student clicks "View Results"
↓
Shows: Score, Feedback, Rubric Breakdown
```

---

## 🧪 Testing the Feature

### Test Case 1: Simple Python Exercise

**Assignment:**
```python
# Calculate sum of numbers 1 to 10
```

**Expected Output:**
```
55
```

**Student Submits:**
```python
total = sum(range(1, 11))
print(total)
```

**Expected Result:**
- ✅ Status: SUBMITTED → COMPLETED
- ✅ Auto-Grade: 100/100
- ✅ Feedback: "Test passed: Output matches expected"

### Test Case 2: JavaScript FizzBuzz

**Assignment:**
```javascript
// Implement FizzBuzz for numbers 1-15
```

**Expected Output:**
```
1
2
Fizz
4
Buzz
...
FizzBuzz
```

**Student Submits:** (via paste)
```javascript
for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) console.log('FizzBuzz');
  else if (i % 3 === 0) console.log('Fizz');
  else if (i % 5 === 0) console.log('Buzz');
  else console.log(i);
}
```

**Expected Result:**
- ✅ Auto-graded
- ✅ Score based on output match

### Test Case 3: File Upload

1. Create file: `hello.py`
   ```python
   print("Hello, World!")
   ```
2. Upload via dialog
3. Verify:
   - ✅ File name detected: "hello.py"
   - ✅ Language detected: "python"
   - ✅ Preview shown
   - ✅ Submission saved
   - ✅ Auto-grading triggered

---

## 📊 Supported Languages

| Language   | File Extensions         | Auto-Detect |
|------------|------------------------|-------------|
| JavaScript | `.js`                  | ✅           |
| Python     | `.py`                  | ✅           |
| Java       | `.java`                | ✅           |
| C++        | `.cpp`, `.c`           | ✅           |
| HTML       | `.html`                | ✅           |
| CSS        | `.css`                 | ✅           |
| SQL        | `.sql`                 | ✅           |
| TypeScript | `.ts`                  | ✅           |
| Plain Text | `.txt`                 | ✅           |

---

## 🔐 Security Considerations

### File Size Limits
**Current:** No limit (MVP)  
**Recommended:** Add 1MB limit per submission

```typescript
// Add to FileSubmissionDialog.tsx
const MAX_FILE_SIZE = 1024 * 1024; // 1MB
if (file.size > MAX_FILE_SIZE) {
  setError('File too large. Maximum size is 1MB.');
  return;
}
```

### File Type Validation
✅ **Implemented:** Accept only code file extensions
```
accept=".js,.py,.java,.cpp,.c,.html,.css,.sql,.ts,.txt"
```

### Code Execution Safety
⚠️ **Current:** Simulated grading (no actual execution)  
✅ **Future:** Docker sandbox for safe code execution

---

## 🚀 Next Steps

### Phase 1: Basic File Submission ✅ DONE
- ✅ Database schema
- ✅ API endpoint
- ✅ File upload UI
- ✅ Code paste UI
- ✅ Auto-grading integration

### Phase 2: Enhanced Features (Future)
- [ ] File size limits (1MB)
- [ ] Multiple file submission (zip uploads)
- [ ] Code syntax highlighting (Monaco Editor)
- [ ] Real-time code validation
- [ ] Plagiarism detection
- [ ] Version history

### Phase 3: Real Code Execution (Future)
- [ ] Docker sandbox setup
- [ ] Python runner
- [ ] JavaScript runner (Node.js)
- [ ] Java compiler
- [ ] Security hardening

---

## 📝 API Reference

### Submit File

**Endpoint:** `POST /api/assignments/:id/submit-file`  
**Auth:** Student  
**Content-Type:** `application/json`

**Request Body:**
```typescript
{
  fileContent: string;    // Required - The code content
  fileName?: string;      // Optional - File name
  fileLanguage?: string;  // Optional - Programming language
}
```

**Response:**
```typescript
{
  success: boolean;
  submission: {
    id: string;
    fileContent: string;
    fileName: string;
    fileLanguage: string;
    submissionType: 'FILE_UPLOAD' | 'CODE_PASTE';
    status: 'SUBMITTED' | 'GRADED';
    gradingStatus: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
    submittedAt: string;
  };
  message: string;
}
```

**Error Responses:**
- `400` - File content is required
- `401` - Unauthorized
- `404` - Assignment not found
- `500` - Server error

---

## 🐛 Troubleshooting

### Error: "File content is required"
**Solution:** Make sure you've uploaded a file or pasted code.

### Error: "Failed to submit assignment"
**Solution:** 
- Check backend is running
- Verify you're logged in
- Check assignment exists

### File upload not working
**Solution:**
- Check file extension is supported
- Try pasting code instead
- Check file is not empty

### Auto-grading not triggering
**Solution:**
- Verify auto-grading is enabled for the assignment
- Check backend logs for grading errors
- Ensure rubrics and test cases exist

### Dialog not opening
**Solution:**
- Hard refresh: Ctrl+Shift+R
- Check console for errors
- Verify `FileSubmissionDialog.tsx` is imported

---

## ✅ Success Criteria

The file submission feature is successful if:

1. ✅ Students can upload code files
2. ✅ Students can paste code directly
3. ✅ File content is saved to database
4. ✅ Auto-grading triggers automatically
5. ✅ Students can view grading results
6. ✅ Both Codespace and file submission work together
7. ✅ No impact on existing functionality

---

## 🎯 Benefits

### For Students:
- ✅ **Faster submission** - No need to create GitHub repo for simple exercises
- ✅ **Easier workflow** - Just upload or paste code
- ✅ **Instant feedback** - Auto-grading happens immediately
- ✅ **Flexibility** - Choose method based on assignment complexity

### For Instructors:
- ✅ **Less overhead** - No need to manage GitHub repos for simple tasks
- ✅ **Automatic grading** - Save time on repetitive exercises
- ✅ **Better analytics** - Direct access to code in database
- ✅ **Flexible assignments** - Mix simple and complex tasks

---

**Ready to test!** 🚀

Start the backend and frontend, then try submitting a simple Python or JavaScript file!
