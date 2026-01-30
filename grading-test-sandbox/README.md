# Grading Test Sandbox ✅

Standalone testing environment for the auto-grading engine. Test, validate, and refine grading logic before integrating into the main platform.

## 🎯 Status: **READY FOR TESTING**

All core components implemented and working:
- ✅ JavaScript code analyzer (AST-based)
- ✅ Test runner with output capture
- ✅ Rubric processor (OUTPUT_MATCH + CODE_ANALYSIS)
- ✅ Weighted score calculator
- ✅ Batch testing with comparison reports
- ✅ 3 test submissions with expected scores

## 🚀 Quick Start

```bash
# Install dependencies
cd grading-test-sandbox
npm install

# Run all tests (recommended)
npm test

# Test individual submissions
npm run test:perfect   # 100% (A+)
npm run test:partial   # 80% (B-)
npm run test:failing   # 40% (F)
```

## 📊 Test Results

### Batch Test Comparison

```
┌────────────────────────────────┬───────┬────────────┬─────────────────────┐
│ Submission                     │ Grade │ Score      │ Rubrics             │
├────────────────────────────────┼───────┼────────────┼─────────────────────┤
│ submission-1-perfect           │ A+    │ 100/100    │ 2/2 passed          │
│ submission-2-partial           │ B-    │ 80/100     │ 1/2 passed          │
│ submission-3-failing           │ F     │ 40/100     │ 1/2 passed          │
└────────────────────────────────┴───────┴────────────┴─────────────────────┘

STATISTICS:
   Total Submissions: 3
   Average Score: 73.33%
   Highest Score: 100%
   Lowest Score: 40%
```

### Submission Details

#### 1. submission-1-perfect (100%)
- ✅ OUTPUT_MATCH: 60/60 (100%) - All tests pass
- ✅ CODE_ANALYSIS: 40/40 (100%) - Uses for loop + while loop
- **Grade:** A+

#### 2. submission-2-partial (80%)
- ✅ OUTPUT_MATCH: 60/60 (100%) - All tests pass
- ❌ CODE_ANALYSIS: 20/40 (50%) - Missing while loop (uses for loop only)
- **Grade:** B-

#### 3. submission-3-failing (40%)
- ❌ OUTPUT_MATCH: 0/60 (0%) - Wrong output (sum calculation bug)
- ✅ CODE_ANALYSIS: 40/40 (100%) - Uses for loop + while loop
- **Grade:** F

## 📁 Directory Structure

```
grading-test-sandbox/
├── test-repos/              # Sample submissions
│   ├── submission-1-perfect/
│   ├── submission-2-partial/
│   └── submission-3-failing/
├── test-rubrics/            # Rubric configurations
│   └── loops-assignment.json
├── analyzer/                # Code analysis
│   └── javascript-analyzer.js
├── runner/                  # Test execution
│   └── test-runner-js.js
├── grading-engine/          # Core logic
│   ├── rubric-processor.js
│   └── score-calculator.js
├── scripts/                 # Test scripts
│   ├── test-grading.js      # Single submission
│   └── test-all.js          # Batch testing
└── results/                 # Output (auto-generated)
```

## 🧪 Available Commands

```bash
# Run all submissions and generate comparison report
npm test

# Test single submission with custom paths
npm run test:single <submission.js> <rubric.json>

# Quick test predefined submissions
npm run test:perfect
npm run test:partial
npm run test:failing

# Analyze code directly (debugging)
npm run analyze <file.js>

# Run tests only (debugging)
npm run run-tests <submission.js> <rubric.json>
```

## 📋 Rubric Configuration

### Current Test Rubric

**Assignment:** Loop Practice Assignment (100 points)

**Rubric 1: Basic Functionality** (60%, OUTPUT_MATCH)
- Tests if program produces correct output
- 1 test case: expects specific console output

**Rubric 2: Loop Usage** (40%, CODE_ANALYSIS)
- Requirement 1 (20 pts): Must use for loop
- Requirement 2 (20 pts): Must use while loop

### Supported CODE_ANALYSIS Requirements

| Requirement Type | Description | Parameters |
|-----------------|-------------|------------|
| `MUST_USE_FOR_LOOP` | Requires for loop | - |
| `MUST_USE_WHILE_LOOP` | Requires while loop | - |
| `MUST_USE_SWITCH_CASE` | Requires switch statement | - |
| `MUST_USE_IF_STATEMENT` | Requires if statement | - |
| `MUST_USE_FUNCTION` | Requires function declaration | - |
| `MUST_USE_CLASS` | Requires class | - |
| `MUST_USE_ARRAY_METHOD` | Requires array method | `method` (optional) |
| `MIN_LOOPS` | Minimum number of loops | `min` |
| `MIN_FUNCTIONS` | Minimum number of functions | `min` |
| `MAX_COMPLEXITY` | Maximum cyclomatic complexity | `max` |
| `MUST_USE_ASYNC_AWAIT` | Requires async/await | - |
| `MUST_USE_DESTRUCTURING` | Requires destructuring | - |

### Example Rubric File

```json
{
  "assignmentName": "Loop Practice Assignment",
  "totalPoints": 100,
  "rubrics": [
    {
      "type": "OUTPUT_MATCH",
      "name": "Basic Functionality",
      "weight": 60,
      "maxScore": 60,
      "testCases": [
        {
          "name": "Program runs without errors",
          "expectedOutput": "Sum: 55\nEvens: 3\n1 2 3 4 5",
          "points": 60
        }
      ]
    },
    {
      "type": "CODE_ANALYSIS",
      "name": "Loop Usage",
      "weight": 40,
      "maxScore": 40,
      "requirements": [
        {
          "type": "MUST_USE_FOR_LOOP",
          "description": "Must use at least one for loop",
          "points": 20
        },
        {
          "type": "MUST_USE_WHILE_LOOP",
          "description": "Must use at least one while loop",
          "points": 20
        }
      ]
    }
  ]
}
```

## 🔍 Code Analyzer

The JavaScript analyzer uses AST (Abstract Syntax Tree) parsing with `acorn`.

### Detected Patterns
- **Loops:** for, while, do-while, for-of, for-in, forEach
- **Conditionals:** if, switch, ternary operator
- **Functions:** function declarations, arrow functions, async
- **OOP:** classes, constructors, inheritance
- **Array Methods:** map, filter, reduce, find, some, every
- **ES6+:** destructuring, spread, template literals, promises
- **Metrics:** cyclomatic complexity, LOC, function/loop counts

### Example Output

```bash
$ node analyzer/javascript-analyzer.js test-repos/submission-1-perfect/index.js
```

```json
{
  "success": true,
  "metrics": {
    "hasForLoop": true,
    "hasWhileLoop": true,
    "numLoops": 3,
    "numFunctions": 3,
    "complexity": 6,
    "loc": 54,
    ...
  }
}
```

## 📈 Grading Workflow

```
1. Code Analysis → Parse AST, extract metrics
2. Test Execution → Run code, capture output
3. Rubric Processing → Evaluate requirements
4. Score Calculation → Compute weighted scores
5. Feedback Generation → Generate detailed results
```

## 📄 Sample Output

```
================================================================================
GRADING ENGINE TEST
================================================================================

📊 Step 1: Analyzing code...
✅ Code analysis complete
   - Lines of code: 54
   - Functions: 3
   - Loops: 3
   - Complexity: 6

🧪 Step 2: Running test cases...
✅ Tests complete
   - Passed: 1/1
   - Pass rate: 100%

📋 Step 3: Processing rubrics...
✅ Rubrics processed

🎯 Step 4: Calculating final score...
✅ Score calculated

================================================================================
GRADING RESULTS
================================================================================

📝 Assignment: Loop Practice Assignment
⏱️  Execution Time: 116ms

────────────────────────────────────────────────────────────────────────────────
RUBRIC BREAKDOWN
────────────────────────────────────────────────────────────────────────────────

✅ Basic Functionality (OUTPUT_MATCH)
   Score: 60/60 (100%)
   Weight: 60%
   Weighted Contribution: 60%
   Feedback: Passed 1/1 test cases

✅ Loop Usage (CODE_ANALYSIS)
   Score: 40/40 (100%)
   Weight: 40%
   Weighted Contribution: 40%
   Feedback: Met 2/2 code requirements

────────────────────────────────────────────────────────────────────────────────
FINAL SCORE
────────────────────────────────────────────────────────────────────────────────

🎓 Grade: A+
📊 Score: 100/100
📈 Percentage: 100%

Summary:
   - Rubrics Passed: 2/2
   - Total Weight: 100%
   - Weighted Score: 100%

================================================================================
```

## 🧩 Adding New Test Submissions

1. Create directory: `test-repos/submission-N-name/`
2. Add `index.js` with your test code
3. Run: `npm run test:single test-repos/submission-N-name/index.js test-rubrics/loops-assignment.json`

## ⚙️ Customizing Rubrics

### Adjust Weights
Edit `test-rubrics/loops-assignment.json`:
```json
{
  "weight": 70,  // Change from 60
  "maxScore": 70
}
```

### Add Requirements
```json
{
  "type": "MIN_FUNCTIONS",
  "min": 5,
  "description": "Must have at least 5 functions",
  "points": 15
}
```

### Create New Rubric
1. Copy `test-rubrics/loops-assignment.json`
2. Rename and modify
3. Test with: `npm run test:single <submission> <your-rubric.json>`

## 📤 Results Output

Results are saved to `results/` directory:

- **Individual:** `results/submission-1-perfect.json`
- **Combined:** `results/all-results.json`

Each result includes:
- Execution time
- Code metrics
- Test results
- Rubric scores
- Weighted breakdown
- Final grade

## ✅ Validation Checklist

- [x] Code analyzer detects all pattern types
- [x] Test runner captures stdout/stderr correctly
- [x] Rubric processor evaluates requirements accurately
- [x] Score calculator computes weighted scores correctly
- [x] Perfect submission scores 100%
- [x] Partial submission scores appropriately (80%)
- [x] Failing submission scores appropriately (40%)
- [x] Batch testing works with multiple submissions
- [x] Results exported to JSON
- [x] Detailed feedback generated

## 🔧 Troubleshooting

**Issue:** Code analysis fails
```bash
# Test analyzer directly
npm run analyze test-repos/submission-1-perfect/index.js
```

**Issue:** Test execution fails
```bash
# Test runner directly
npm run run-tests test-repos/submission-1-perfect/index.js test-rubrics/loops-assignment.json
```

**Issue:** Score doesn't match expectations
- Check rubric weights sum to 100%
- Review requirement points allocation
- Examine `results/*.json` for detailed breakdown

## 🎓 Manual Testing Guide

### Step 1: Run All Tests
```bash
npm test
```
Review the comparison table and statistics.

### Step 2: Inspect Results
```bash
# View detailed JSON (Windows PowerShell)
Get-Content results\submission-1-perfect.json

# View detailed JSON (bash/cmd)
cat results/submission-1-perfect.json
```

### Step 3: Experiment with Weights
Edit `test-rubrics/loops-assignment.json`, change weights, rerun tests.

### Step 4: Add Your Own Submission
Create a new submission folder and test it.

### Step 5: Validate Scoring Logic
Ensure scores align with your grading expectations.

## 🚀 Next Steps for Integration

Once you're satisfied with the grading engine:

1. **Backend Integration**
   - Migrate `analyzer/` and `grading-engine/` to main platform
   - Update GitHub Actions workflow to use new analyzer
   - Update webhook handler to use new rubric processor

2. **Database Updates**
   - Add `requirements` JSON field to Rubric table
   - Add `codeMetrics` JSON field to GradingResult table

3. **Frontend Updates**
   - Add CODE_ANALYSIS rubric type to assignment creation UI
   - Add requirement configuration interface
   - Display code metrics in grading results

4. **Testing**
   - Test with real assignments
   - Validate with different programming languages (if needed)
   - Performance test with large submissions

## 📝 Notes

- All tests are deterministic and reproducible
- The grading engine is stateless (no database required)
- Results are human-readable and machine-parseable (JSON)
- Unlimited test submissions and rubrics supported
- Weighted scoring with any weight distribution works
- Fast execution: ~100-150ms per submission

---

**Ready to test?** Run `npm test` and review the results! 🎉
