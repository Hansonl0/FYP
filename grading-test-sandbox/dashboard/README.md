# Visual Dashboard 📊

Beautiful, user-friendly interface for viewing grading results without understanding the technical details.

## Quick Start

### Step 1: Run Tests
```bash
npm test
```

### Step 2: Open Dashboard
Simply open `dashboard/index.html` in your web browser:

**Windows:**
```bash
# Open with default browser
start dashboard\index.html

# Or open with specific browser
chrome dashboard\index.html
firefox dashboard\index.html
```

**Mac/Linux:**
```bash
open dashboard/index.html
```

Or just **double-click** `dashboard/index.html` in File Explorer!

## Features

### 📈 Statistics Overview
- **Total Submissions** - Number of tests run
- **Average Score** - Mean score across all submissions
- **Perfect Scores** - Count of 100% scores
- **Pass Rate** - Percentage of submissions scoring ≥60%

### 📊 Comparison Table
- Ranked list of all submissions
- Quick overview of scores and grades
- Click any row to jump to detailed results
- Sortable columns

### 📋 Detailed Results Cards
For each submission:
- **Grade Badge** - Letter grade (A+ to F)
- **Score Breakdown** - Points, percentage, execution time
- **Progress Bar** - Visual representation of score
- **Rubric Results** - Individual rubric pass/fail with feedback

### 🎨 Visual Indicators
- ✅ Green - Passed
- ❌ Red - Failed
- Color-coded grades (A=green, B=blue, C/D=orange, F=red)
- Hover effects for interactivity

### 🔄 Controls
- **Refresh Results** - Reload latest test results
- **Instructions** - View how-to guide
- **Download JSON** - Export results as JSON file

## No Technical Knowledge Needed!

The dashboard is designed for anyone to use:
- ✅ No command line experience required
- ✅ No coding knowledge needed
- ✅ Simple point-and-click interface
- ✅ Clear visual feedback
- ✅ Plain English explanations

## Understanding the Results

### Grade Scale
- **A+, A, A-** (90-100%) - Excellent work
- **B+, B, B-** (80-89%) - Good work
- **C+, C, C-** (70-79%) - Satisfactory
- **D+, D, D-** (60-69%) - Below average
- **F** (<60%) - Needs improvement

### Rubric Types

**OUTPUT_MATCH (🎯 Functionality Tests)**
- Tests if code produces correct output
- Checks if program works correctly
- Higher score = more test cases passed

**CODE_ANALYSIS (🔍 Code Requirements)**
- Checks if code uses required programming concepts
- Examples: loops, functions, classes
- Higher score = more requirements met

### Reading Results

**Example Submission Card:**
```
submission-1-perfect                           A+
├─ Final Score: 100/100
├─ Percentage: 100%
└─ Execution Time: 116ms

Progress: ████████████████████████████████ 100%

Rubrics:
  ✅ Basic Functionality (OUTPUT_MATCH)
     Score: 60/60 (100%)
     Weight: 60% | Contribution: 60%
     Feedback: Passed 1/1 test cases

  ✅ Loop Usage (CODE_ANALYSIS)
     Score: 40/40 (100%)
     Weight: 40% | Contribution: 40%
     Feedback: Met 2/2 code requirements
```

**What this means:**
- Got perfect score (100/100 = A+)
- Ran in 116 milliseconds
- Passed all functionality tests (60/60)
- Met all code requirements (40/40)
- Both rubrics contributed to final grade

## Troubleshooting

### Issue: Dashboard shows "No Results Found"
**Solution:** Run tests first
```bash
npm test
```

### Issue: Dashboard shows old results
**Solution:** Click "Refresh Results" button or reload page

### Issue: Can't open HTML file
**Solution:** Right-click `index.html` → Open with → Choose your browser

### Issue: Dashboard looks broken
**Solution:** 
- Make sure you're opening `index.html` (not another file)
- Try a modern browser (Chrome, Firefox, Edge)
- Clear browser cache (Ctrl+Shift+Delete)

## Tips for Non-Technical Users

1. **Run tests first** - Always run `npm test` before opening dashboard
2. **Refresh after changes** - Click refresh button to see new results
3. **Click rows** - Click any row in the table to see details
4. **Hover for effects** - Hover over cards for animations
5. **Download results** - Use Download JSON to save results

## For Instructors

### Viewing Student Results
1. Student submits code → Placed in `test-repos/`
2. You run `npm test`
3. Open dashboard to see results
4. Review scores and feedback
5. Identify which requirements passed/failed

### Comparing Submissions
- Table shows all submissions ranked by score
- Easy to see which students performed well
- Identify common issues (e.g., many failing same rubric)
- Export data for grade book with Download JSON

### Understanding Feedback
Each rubric shows:
- **Score** - Points earned
- **Percentage** - Success rate for that rubric
- **Weight** - How much it affects final grade
- **Contribution** - Weighted points added to total
- **Feedback** - Specific details about performance

## Advanced Features

### Clickable Table Rows
Click any submission in the comparison table to auto-scroll to detailed results.

### JSON Export
Download complete results as JSON for:
- Import into spreadsheet software
- Grade book integration
- Data analysis
- Record keeping

### Responsive Design
Dashboard works on:
- Desktop computers
- Tablets
- Large mobile devices

## Need Help?

See the Instructions page within the dashboard (click 📖 Instructions button).

For technical details, see main README.md in parent directory.

---

**Ready to view results?** Just run `npm test` and open `dashboard/index.html`! 🎉
