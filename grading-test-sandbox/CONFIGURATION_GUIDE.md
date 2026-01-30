# Configuration Guide 📝

Complete guide to customizing the grading test sandbox for your needs.

## Table of Contents
1. [Creating Custom Rubrics](#creating-custom-rubrics)
2. [Adding New Submissions](#adding-new-submissions)
3. [Customizing Requirements](#customizing-requirements)
4. [Adjusting Scoring Weights](#adjusting-scoring-weights)
5. [Customizing Feedback](#customizing-feedback)
6. [Language-Specific Configuration](#language-specific-configuration)

---

## Creating Custom Rubrics

### Step 1: Copy Template

```bash
# Copy existing rubric as template
copy test-rubrics\loops-assignment.json test-rubrics\my-assignment.json
```

### Step 2: Edit Basic Information

```json
{
  "assignmentName": "Your Assignment Name",
  "description": "Assignment description",
  "totalPoints": 100,
  "rubrics": [ ... ]
}
```

### Step 3: Configure OUTPUT_MATCH Rubric

Tests if code produces correct output:

```json
{
  "id": "rubric-1",
  "type": "OUTPUT_MATCH",
  "name": "Functionality Tests",
  "description": "Tests if code produces correct output",
  "weight": 60,
  "maxScore": 60,
  "testCases": [
    {
      "name": "Test case description",
      "expectedOutput": "Expected output text",
      "points": 20
    },
    {
      "name": "Another test case",
      "input": "optional input data",
      "expectedOutput": "Another expected output",
      "points": 20
    }
  ]
}
```

**Key Points:**
- `weight`: Percentage of total grade (all weights must sum to 100)
- `maxScore`: Maximum points for this rubric
- `expectedOutput`: Exact text to match (including whitespace)
- `input`: Optional input to pass to program

### Step 4: Configure CODE_ANALYSIS Rubric

Checks if code uses required programming concepts:

```json
{
  "id": "rubric-2",
  "type": "CODE_ANALYSIS",
  "name": "Code Requirements",
  "description": "Checks programming concepts used",
  "weight": 40,
  "maxScore": 40,
  "requirements": [
    {
      "type": "MUST_USE_FOR_LOOP",
      "description": "Must use at least one for loop",
      "points": 20
    },
    {
      "type": "MIN_FUNCTIONS",
      "min": 3,
      "description": "Must have at least 3 functions",
      "points": 20
    }
  ]
}
```

**Available Requirements:**

#### Basic Requirements
```json
{ "type": "MUST_USE_FOR_LOOP", "points": 10 }
{ "type": "MUST_USE_WHILE_LOOP", "points": 10 }
{ "type": "MUST_USE_IF_STATEMENT", "points": 5 }
{ "type": "MUST_USE_SWITCH_CASE", "points": 10 }
{ "type": "MUST_USE_FUNCTION", "points": 15 }
{ "type": "MUST_USE_CLASS", "points": 20 }
```

#### Quantitative Requirements
```json
{ "type": "MIN_LOOPS", "min": 2, "points": 10 }
{ "type": "MIN_FUNCTIONS", "min": 3, "points": 15 }
{ "type": "MAX_COMPLEXITY", "max": 10, "points": 10 }
```

#### JavaScript-Specific
```json
{ "type": "MUST_USE_ARROW_FUNCTION", "points": 5 }
{ "type": "MUST_USE_ASYNC_AWAIT", "points": 10 }
{ "type": "MUST_USE_DESTRUCTURING", "points": 5 }
{ "type": "MUST_USE_ARRAY_METHOD", "method": "map", "points": 10 }
```

#### Python-Specific
```json
{ "type": "MUST_USE_LIST_COMPREHENSION", "points": 10 }
{ "type": "MUST_USE_LAMBDA", "points": 5 }
{ "type": "MUST_USE_DECORATOR", "points": 10 }
{ "type": "MUST_USE_GENERATOR", "points": 15 }
```

#### Java-Specific
```json
{ "type": "MUST_USE_ARRAY_LIST", "points": 10 }
{ "type": "MUST_USE_HASH_MAP", "points": 10 }
{ "type": "MUST_USE_STREAM", "points": 15 }
{ "type": "MUST_USE_INTERFACE", "points": 15 }
```

---

## Adding New Submissions

### Step 1: Create Submission Directory

```bash
mkdir test-repos\submission-4-custom
```

### Step 2: Add Code File

**JavaScript:**
```bash
# Create index.js
notepad test-repos\submission-4-custom\index.js
```

**Python:**
```bash
# Create main.py
notepad test-repos\submission-4-custom\main.py
```

**Java:**
```bash
# Create Main.java
notepad test-repos\submission-4-custom\Main.java
```

### Step 3: Test Your Submission

```bash
# Test with existing rubric
node scripts\test-grading-multi.js test-repos\submission-4-custom\index.js test-rubrics\loops-assignment.json

# Or create custom rubric first
node scripts\test-grading-multi.js test-repos\submission-4-custom\index.js test-rubrics\my-assignment.json
```

---

## Adjusting Scoring Weights

### Example: Different Weight Distributions

**Output-Heavy (80/20):**
```json
{
  "rubrics": [
    { "type": "OUTPUT_MATCH", "weight": 80, "maxScore": 80 },
    { "type": "CODE_ANALYSIS", "weight": 20, "maxScore": 20 }
  ]
}
```

**Balanced (50/50):**
```json
{
  "rubrics": [
    { "type": "OUTPUT_MATCH", "weight": 50, "maxScore": 50 },
    { "type": "CODE_ANALYSIS", "weight": 50, "maxScore": 50 }
  ]
}
```

**Code Quality Focus (30/70):**
```json
{
  "rubrics": [
    { "type": "OUTPUT_MATCH", "weight": 30, "maxScore": 30 },
    { "type": "CODE_ANALYSIS", "weight": 70, "maxScore": 70 }
  ]
}
```

**Three-Part Grading:**
```json
{
  "rubrics": [
    { "type": "OUTPUT_MATCH", "weight": 40, "maxScore": 40 },
    { "type": "CODE_ANALYSIS", "weight": 40, "maxScore": 40 },
    { "type": "CODE_ANALYSIS", "weight": 20, "maxScore": 20 }
  ]
}
```

**Important:** All weights must sum to 100!

---

## Customizing Feedback

### Modifying Requirement Descriptions

Make feedback more helpful by customizing descriptions:

**Generic:**
```json
{
  "type": "MUST_USE_FOR_LOOP",
  "description": "Must use for loop",
  "points": 20
}
```

**Specific:**
```json
{
  "type": "MUST_USE_FOR_LOOP",
  "description": "Must use a for loop to iterate through the array",
  "points": 20
}
```

### Point Allocation Strategy

**Equal Points:**
```json
[
  { "type": "MUST_USE_FOR_LOOP", "points": 10 },
  { "type": "MUST_USE_WHILE_LOOP", "points": 10 },
  { "type": "MUST_USE_FUNCTION", "points": 10 }
]
```

**Weighted by Difficulty:**
```json
[
  { "type": "MUST_USE_FOR_LOOP", "points": 5 },     // Easy
  { "type": "MUST_USE_CLASS", "points": 15 },       // Medium
  { "type": "MAX_COMPLEXITY", "max": 5, "points": 20 }  // Hard
]
```

---

## Language-Specific Configuration

### JavaScript Assignment Example

```json
{
  "assignmentName": "ES6+ Features Assignment",
  "totalPoints": 100,
  "rubrics": [
    {
      "type": "OUTPUT_MATCH",
      "weight": 50,
      "maxScore": 50,
      "testCases": [ ... ]
    },
    {
      "type": "CODE_ANALYSIS",
      "weight": 50,
      "maxScore": 50,
      "requirements": [
        { "type": "MUST_USE_ARROW_FUNCTION", "points": 10 },
        { "type": "MUST_USE_DESTRUCTURING", "points": 10 },
        { "type": "MUST_USE_ARRAY_METHOD", "method": "map", "points": 15 },
        { "type": "MUST_USE_ASYNC_AWAIT", "points": 15 }
      ]
    }
  ]
}
```

### Python Assignment Example

```json
{
  "assignmentName": "Pythonic Code Assignment",
  "totalPoints": 100,
  "rubrics": [
    {
      "type": "OUTPUT_MATCH",
      "weight": 40,
      "maxScore": 40,
      "testCases": [ ... ]
    },
    {
      "type": "CODE_ANALYSIS",
      "weight": 60,
      "maxScore": 60,
      "requirements": [
        { "type": "MUST_USE_LIST_COMPREHENSION", "points": 15 },
        { "type": "MUST_USE_LAMBDA", "points": 10 },
        { "type": "MUST_USE_DECORATOR", "points": 15 },
        { "type": "MUST_USE_CONTEXT_MANAGER", "points": 20 }
      ]
    }
  ]
}
```

### Java Assignment Example

```json
{
  "assignmentName": "OOP Principles Assignment",
  "totalPoints": 100,
  "rubrics": [
    {
      "type": "OUTPUT_MATCH",
      "weight": 40,
      "maxScore": 40,
      "testCases": [ ... ]
    },
    {
      "type": "CODE_ANALYSIS",
      "weight": 60,
      "maxScore": 60,
      "requirements": [
        { "type": "MUST_USE_CLASS", "points": 10 },
        { "type": "MUST_USE_INTERFACE", "points": 15 },
        { "type": "MUST_USE_INHERITANCE", "points": 15 },
        { "type": "MUST_USE_ARRAY_LIST", "points": 10 },
        { "type": "MUST_USE_STREAM", "points": 10 }
      ]
    }
  ]
}
```

---

## Testing Your Configuration

### Step 1: Validate JSON Syntax

```bash
# Use online validator or VS Code
# Paste your rubric JSON to check for syntax errors
```

### Step 2: Test with Known Submission

```bash
# Test with perfect submission first
node scripts\test-grading-multi.js test-repos\submission-1-perfect\index.js test-rubrics\my-assignment.json
```

### Step 3: Verify Scoring

Check the output:
1. Do all rubrics appear?
2. Do weights sum to 100?
3. Are scores calculated correctly?
4. Is feedback helpful?

### Step 4: Test Edge Cases

Create test submissions for:
- Perfect score (100%)
- Partial score (50-80%)
- Failing score (0-40%)

---

## Common Configurations

### Beginner Assignment (Lenient)
```json
{
  "totalPoints": 100,
  "rubrics": [
    { "type": "OUTPUT_MATCH", "weight": 70, "maxScore": 70 },
    { "type": "CODE_ANALYSIS", "weight": 30, "maxScore": 30 }
  ]
}
```

### Intermediate Assignment (Balanced)
```json
{
  "totalPoints": 100,
  "rubrics": [
    { "type": "OUTPUT_MATCH", "weight": 50, "maxScore": 50 },
    { "type": "CODE_ANALYSIS", "weight": 50, "maxScore": 50 }
  ]
}
```

### Advanced Assignment (Strict)
```json
{
  "totalPoints": 100,
  "rubrics": [
    { "type": "OUTPUT_MATCH", "weight": 30, "maxScore": 30 },
    { "type": "CODE_ANALYSIS", "weight": 70, "maxScore": 70 }
  ]
}
```

---

## Troubleshooting

### Issue: Weights Don't Sum to 100
**Error:** `Total weight is X%, expected 100%`
**Fix:** Adjust weights so they sum to exactly 100

### Issue: Requirement Not Detected
**Possible Causes:**
- Code doesn't actually use that feature
- Analyzer limitation (especially for Java)
- Language mismatch

**Fix:** Test analyzer directly:
```bash
node analyzer\javascript-analyzer.js your-file.js
python analyzer\python-analyzer.py your-file.py
node analyzer\java-analyzer.js your-file.java
```

### Issue: Test Output Doesn't Match
**Possible Causes:**
- Extra whitespace or newlines
- Different output format

**Fix:** Check exact output:
```bash
node your-file.js
# Compare with expectedOutput in rubric
```

---

## Best Practices

1. **Start Simple** - Begin with 2 rubrics (OUTPUT_MATCH + CODE_ANALYSIS)
2. **Test Incrementally** - Test each change with known submissions
3. **Clear Descriptions** - Make requirement descriptions specific
4. **Balanced Points** - Distribute points based on difficulty
5. **Validate JSON** - Always check JSON syntax before testing
6. **Document Intent** - Add comments in description fields
7. **Version Control** - Keep different rubric versions

---

## Quick Reference

### File Locations
- **Rubrics:** `test-rubrics/`
- **Submissions:** `test-repos/`
- **Analyzers:** `analyzer/`
- **Test Runners:** `runner/`
- **Results:** `results/` (auto-generated)

### Test Commands
```bash
# Single test
node scripts\test-grading-multi.js <submission> <rubric.json>

# Batch test
node scripts\test-all.js

# Direct analyzer test
node analyzer\javascript-analyzer.js <file>
```

### Common Weights
- 80/20 - Output focus
- 60/40 - Balanced with output priority
- 50/50 - Perfectly balanced
- 40/60 - Code quality focus
- 30/70 - Strict code quality

---

**Need help?** See README.md for full documentation or MULTI_LANGUAGE.md for language-specific features.
