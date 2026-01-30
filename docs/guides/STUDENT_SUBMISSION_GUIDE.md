# How to Submit Assignments - Student Guide

## Submission Methods

You have **two ways** to submit assignments:

### Method 1: Submit from Codespace (Recommended)
**Best for:** Complex projects, multi-file assignments, GitHub template assignments

**Steps:**
1. **Launch Codespace**
   - Go to "My Assignments"
   - Find your assignment
   - Click **"Launch Codespace"** button
   - Wait for codespace to open (opens in new tab)
   - A GitHub repository is automatically created for you

2. **Work on Your Code**
   - Edit files in the codespace
   - Save your work (Ctrl+S or Cmd+S)
   - Test your code

3. **Commit and Push to GitHub** ⚠️ **REQUIRED**
   - Open terminal in codespace
   - Run these commands:
     ```bash
     git add .
     git commit -m "Complete assignment"
     git push
     ```
   - Or use VS Code Source Control panel (Ctrl+Shift+G)

4. **Submit**
   - Return to "My Assignments" page
   - Click **"Submit from Codespace"** button
   - Enter file path (e.g., `main.py` or `src/index.js`)
   - Click Submit
   - ✅ Done! Auto-grading starts automatically

---

### Method 2: Upload/Paste Code (Quick Submit)
**Best for:** Simple exercises, single-file assignments, skeleton code assignments

**Steps:**
1. **Write Your Code**
   - Work locally or in any editor
   - Complete the assignment

2. **Submit**
   - Go to "My Assignments"
   - Find your assignment
   - Click **"Upload/Paste"** button
   - Paste your code into the text area
   - Enter filename (e.g., `solution.py`)
   - Select language
   - Click Submit
   - ✅ Done! Auto-grading starts automatically

---

## Common Errors and Solutions

### Error: "No Codespace found for this assignment"

**Cause:** You clicked "Submit from Codespace" without launching a codespace first.

**Solution:**
- **Option A:** Click "Launch Codespace" first, then submit
- **Option B:** Use "Upload/Paste" instead (no codespace needed)

---

### Error: "File not found" or "Path not found"

**Cause:** The file path you entered doesn't exist in your GitHub repo, OR you didn't push your changes.

**Solution:**
1. Make sure you committed and pushed:
   ```bash
   git status  # Check if there are uncommitted changes
   git add .
   git commit -m "My work"
   git push
   ```
2. Double-check the file path:
   - ✅ Correct: `main.py` or `src/app.js`
   - ❌ Wrong: `/main.py` or `./src/app.js`

---

### Codespace Won't Launch

**Possible causes:**
- Network issues
- GitHub API rate limit
- Assignment has no template configured

**Solution:**
- Refresh the page and try again
- Contact your instructor if problem persists
- Use "Upload/Paste" as alternative

---

## Submission Status

After submitting, you'll see one of these statuses:

| Status | Meaning |
|--------|---------|
| **Not Started** | No submission yet |
| **Submitted** | Submitted, waiting for grading |
| **Graded** | Instructor graded your work |

---

## Auto-Grading

Some assignments have **automatic grading** enabled:

✅ **Auto-graded assignments:**
- Results appear within seconds
- Test cases run automatically
- You see pass/fail for each test
- Grade calculated automatically

👨‍🏫 **Manual-graded assignments:**
- Instructor reviews your code
- May take 1-3 days
- You'll get detailed feedback

---

## Tips for Success

### Before Submitting:
- ✅ Test your code thoroughly
- ✅ Make sure all requirements are met
- ✅ Check the due date
- ✅ Commit and push all changes (if using codespace)
- ✅ Verify file paths are correct

### After Submitting:
- ✅ Check submission status
- ✅ Review auto-grading results (if available)
- ✅ Read instructor feedback
- ✅ Resubmit if allowed and needed

---

## Resubmission

Most assignments allow resubmission:
- Follow the same steps as initial submission
- New submission replaces old one
- Latest submission counts for grading

---

## Need Help?

1. **Check this guide first**
2. **Review assignment instructions**
3. **Check submission dialog help text**
4. **Contact your instructor**
5. **Check with classmates** (if collaboration is allowed)

---

## Frequently Asked Questions

**Q: Can I submit after the due date?**
A: Depends on instructor settings. Late submissions may be penalized.

**Q: Can I see my code after submitting?**
A: Yes, view results page shows your submitted code.

**Q: Can I edit after submitting?**
A: No, but you can resubmit if allowed.

**Q: Do I need a GitHub account?**
A: Yes, required for codespace method. Upload/Paste works without GitHub.

**Q: What if I don't see my assignment?**
A: Contact instructor - you may not be enrolled in the course.

**Q: Can I work offline?**
A: Yes with Upload/Paste method. Codespace requires internet.

---

## Quick Reference Card

### Codespace Method
```
Launch Codespace → Code → Commit → Push → Submit from Codespace
```

### Upload/Paste Method
```
Code Locally → Submit → Paste Code → Done
```

---

**Status:** ✅ Production Guide  
**Last Updated:** January 2026
