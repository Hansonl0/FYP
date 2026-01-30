# Getting Started 🚀

**Quick guide for non-technical users to test the grading sandbox.**

## What You Need

- ✅ **Node.js** installed (for running tests)
- ✅ **Web browser** (Chrome, Firefox, Edge, or Safari)
- ✅ **5 minutes** of your time

## Simple 3-Step Process

### Step 1: Open Terminal/Command Prompt 💻

**Windows:**
1. Press `Windows + R`
2. Type `cmd` and press Enter
3. Navigate to folder:
   ```bash
   cd C:\Users\h\Desktop\FY\codespace-learning-platform\grading-test-sandbox
   ```

**Mac:**
1. Press `Command + Space`
2. Type `Terminal` and press Enter
3. Navigate to folder:
   ```bash
   cd /path/to/codespace-learning-platform/grading-test-sandbox
   ```

### Step 2: Run Tests 🧪

In the terminal, type:
```bash
npm test
```

**What this does:**
- Tests 3 example submissions
- Calculates grades automatically
- Generates a results file
- Takes about 30 seconds

**You'll see:**
```
Found 3 submission(s) to test:
  1. submission-1-perfect
  2. submission-2-partial
  3. submission-3-failing

Testing: submission-1-perfect
================================================================================
GRADING ENGINE TEST
================================================================================
...
🎓 Grade: A+
📊 Score: 100/100
...
```

### Step 3: View Results 📊

**Option A: Visual Dashboard (Recommended)**

1. Double-click `dashboard\index.html` in File Explorer
   
   OR in terminal:
   ```bash
   npm run dashboard
   ```

2. Your browser opens automatically
3. See beautiful charts and results!

**Option B: Text Results**

Results are also saved in `results/` folder:
- `all-results.json` - All submissions
- `submission-1-perfect.json` - Individual results

## Understanding the Dashboard

### Main Screen

When you open the dashboard, you'll see:

```
┌─────────────────────────────────────────────────────┐
│  🎓 Grading Test Sandbox Dashboard                  │
│  Visual interface for reviewing grading results     │
└─────────────────────────────────────────────────────┘

[🔄 Refresh] [📖 Instructions] [💾 Download JSON]

┌──────────────┬──────────────┬──────────────┬──────────────┐
│ Total        │ Average      │ Perfect      │ Pass Rate    │
│ Submissions  │ Score        │ Scores       │ (≥60%)       │
│      3       │   73.3%      │      1       │   66.7%      │
└──────────────┴──────────────┴──────────────┴──────────────┘
```

### Results Table

```
┌──────┬────────────────────────┬──────────┬───────┬────────┐
│ Rank │ Submission             │ Grade    │ Score │ %      │
├──────┼────────────────────────┼──────────┼───────┼────────┤
│  1   │ submission-1-perfect   │ A+       │100/100│ 100%   │
│  2   │ submission-2-partial   │ B-       │ 80/100│  80%   │
│  3   │ submission-3-failing   │ F        │ 40/100│  40%   │
└──────┴────────────────────────┴──────────┴───────┴────────┘
```

**Click any row** to see detailed results below!

### Detailed Results

Each submission shows:

```
submission-1-perfect                              [A+]
├─ Final Score: 100/100
├─ Percentage: 100%
└─ Execution Time: 116ms

Progress: ████████████████████████████████ 100%

Rubrics:
  ✅ Basic Functionality (OUTPUT_MATCH)
     Score: 60/60 (100%)
     Feedback: Passed 1/1 test cases

  ✅ Loop Usage (CODE_ANALYSIS)
     Score: 40/40 (100%)
     Feedback: Met 2/2 code requirements
```

## What the Scores Mean

### Grade Scale
- **A+ / A / A-** (90-100%) = Excellent ⭐⭐⭐
- **B+ / B / B-** (80-89%) = Good ⭐⭐
- **C+ / C / C-** (70-79%) = Average ⭐
- **D+ / D / D-** (60-69%) = Below Average
- **F** (0-59%) = Failing ❌

### Color Coding
- 🟢 **Green** = Passed
- 🔵 **Blue** = Good
- 🟡 **Yellow** = Average
- 🔴 **Red** = Failed

## Common Questions

### Q: What if I see "No Results Found"?
**A:** Run `npm test` first to generate results.

### Q: Results look wrong or outdated?
**A:** Click the "🔄 Refresh Results" button.

### Q: Can I test my own code?
**A:** Yes! See [Adding Your Own Code](#adding-your-own-code) below.

### Q: How do I save the results?
**A:** Click "💾 Download JSON" to save as a file.

### Q: Dashboard won't open?
**A:** Try right-clicking `dashboard/index.html` → Open with → Choose Browser

## Adding Your Own Code

### For JavaScript (.js files)

1. Create a folder in `test-repos`:
   ```bash
   mkdir test-repos\my-submission
   ```

2. Add your code file:
   ```bash
   notepad test-repos\my-submission\index.js
   ```

3. Test it:
   ```bash
   node scripts\test-grading-multi.js test-repos\my-submission\index.js test-rubrics\loops-assignment.json
   ```

### For Python (.py files)

1. Create folder and file:
   ```bash
   mkdir test-repos\my-python-code
   notepad test-repos\my-python-code\main.py
   ```

2. Test it:
   ```bash
   node scripts\test-grading-multi.js test-repos\my-python-code\main.py test-rubrics\loops-assignment.json
   ```

### For Java (.java files)

1. Create folder and file:
   ```bash
   mkdir test-repos\my-java-code
   notepad test-repos\my-java-code\Main.java
   ```

2. Test it:
   ```bash
   node scripts\test-grading-multi.js test-repos\my-java-code\Main.java test-rubrics\loops-assignment.json
   ```

## Customizing Tests

Want to change what's being graded?

**See:** [CONFIGURATION_GUIDE.md](CONFIGURATION_GUIDE.md)

This guide explains:
- ✅ How to create custom rubrics
- ✅ How to adjust scoring weights
- ✅ How to customize feedback
- ✅ Language-specific requirements

## Troubleshooting

### Error: `npm: command not found`
**Solution:** Install Node.js from https://nodejs.org/

### Error: `Cannot find module`
**Solution:** Run `npm install` first

### Dashboard shows blank page
**Solution:** 
1. Make sure you ran `npm test` first
2. Check `results/all-results.json` exists
3. Try refreshing the page (F5)

### Tests fail to run
**Solution:**
1. Check you're in the right directory
2. Run `npm install` to install dependencies
3. Check Node.js is installed: `node --version`

## Quick Command Reference

```bash
# Install dependencies (first time only)
npm install

# Test all submissions
npm test

# Test specific submissions
npm run test:perfect
npm run test:partial
npm run test:failing

# Open dashboard
npm run dashboard

# Test custom code
node scripts\test-grading-multi.js <your-file> test-rubrics\loops-assignment.json
```

## Need More Help?

📖 **Full documentation:**
- [README.md](README.md) - Complete technical guide
- [CONFIGURATION_GUIDE.md](CONFIGURATION_GUIDE.md) - Customization guide
- [MULTI_LANGUAGE.md](MULTI_LANGUAGE.md) - Multi-language support
- [dashboard/README.md](dashboard/README.md) - Dashboard user guide

💡 **Pro Tips:**
- Always run `npm test` before opening dashboard
- Click table rows to jump to detailed results
- Use Download JSON to save results for later
- Check the Instructions page in dashboard for help

---

**Ready?** Open your terminal and run `npm test` then `npm run dashboard`! 🎉
