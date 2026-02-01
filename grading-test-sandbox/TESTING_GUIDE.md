# Unified Grading Test System - User Guide

## Quick Start

### Run All Tests
```bash
node test-runner.js
```

This will automatically find and test all test cases in the `test-cases/` directory.

---

## Creating a New Test Case

### 1. Create Test Case Directory

```bash
mkdir test-cases/my-new-test
mkdir test-cases/my-new-test/submissions
```

### 2. Create `test-config.json`

Create `test-cases/my-new-test/test-config.json`:

```json
{
  "name": "My Assignment Name",
  "description": "Assignment description",
  "language": "Java",
  "expectedOutput": "Expected output here",
  "rubric": {
    "outputCorrectness": 60,
    "codeQuality": {
      "nestedLoops": 20,
      "noHardcoding": 10,
      "noStringConstants": 10
    },
    "requirements": {
      "requireNestedLoops": true,
      "requireLoops": true,
      "detectHardcoded": [
        "println(\"hardcoded\")"
      ],
      "detectStringConstants": [
        "base = \"trick\""
      ]
    }
  },
  "expectedGrades": {
    "Student1.java": 100,
    "Student2.java": 80
  }
}
```

### 3. Add Submission Files

Place student submissions in `test-cases/my-new-test/submissions/`:
- `Student1.java`
- `Student2.java`
- etc.

### 4. Run Tests

```bash
node test-runner.js
```

---

## Configuration Options

### test-config.json Structure

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Assignment name |
| `description` | string | Assignment description |
| `language` | string | Programming language (currently supports "Java") |
| `expectedOutput` | string | Expected output (use `\n` for new lines) |
| `rubric` | object | Grading rubric configuration |
| `expectedGrades` | object | Optional: Expected grades for each submission |

### Rubric Configuration

#### outputCorrectness (required)
Percentage weight for output matching (0-100)

```json
"outputCorrectness": 60
```

#### codeQuality (optional)
Object defining code quality criteria and their weights:

```json
"codeQuality": {
  "nestedLoops": 20,        // Points for using nested loops
  "noHardcoding": 10,       // Points for not hardcoding output
  "noStringConstants": 10   // Points for not using string tricks
}
```

#### requirements (optional)
Defines what to check for in code analysis:

```json
"requirements": {
  "requireNestedLoops": true,           // Check for nested loops
  "requireLoops": true,                 // Check for any loops
  "detectHardcoded": [                  // Patterns to detect hardcoding
    "println(\"value\")"
  ],
  "detectStringConstants": [            // Patterns to detect string tricks
    "base = \"12345\"",
    "String\\s+\\w+\\s*=\\s*\"12345\""  // Regex patterns supported
  ]
}
```

---

## Directory Structure

```
grading-test-sandbox/
├── test-runner.js              # Main test runner
├── test-cases/                 # All test cases go here
│   ├── genstar-triangle/       # Example test case
│   │   ├── test-config.json    # Test configuration
│   │   └── submissions/        # Student submissions
│   │       ├── GS_correct.java
│   │       ├── GS_Constant.java
│   │       └── ...
│   └── my-new-test/            # Your new test case
│       ├── test-config.json
│       └── submissions/
│           ├── Student1.java
│           └── Student2.java
├── runner/                     # Grading engine (don't modify)
└── TESTING_GUIDE.md            # This file
```

---

## Example Test Cases

### Example 1: Simple Output Matching (No Code Analysis)

```json
{
  "name": "Hello World",
  "description": "Print 'Hello World'",
  "language": "Java",
  "expectedOutput": "Hello World",
  "rubric": {
    "outputCorrectness": 100
  }
}
```

### Example 2: With Code Quality Checks

```json
{
  "name": "Loop Assignment",
  "description": "Use loops to print pattern",
  "language": "Java",
  "expectedOutput": "1\n2\n3\n4\n5",
  "rubric": {
    "outputCorrectness": 70,
    "codeQuality": {
      "nestedLoops": 0,
      "noHardcoding": 20,
      "noStringConstants": 10
    },
    "requirements": {
      "requireLoops": true,
      "detectHardcoded": [
        "println(\"1\")",
        "println(\"2\")",
        "println(\"3\")",
        "println(\"4\")",
        "println(\"5\")"
      ]
    }
  },
  "expectedGrades": {
    "correct.java": 100,
    "hardcoded.java": 70
  }
}
```

---

## Understanding Results

### Output Symbols

- ✅ Green checkmark: Test passed / Requirement met
- ❌ Red X: Test failed / Requirement not met
- ⚠️  Warning: Partial pass or issue detected

### Grade Calculation

```
Final Grade = Output Points + Code Quality Points

Output Points = (Matching Lines / Total Lines) × Output Weight
Code Quality Points = Sum of met requirements
```

### Example:
```
Rubric:
- Output: 60%
- Nested Loops: 20%
- No Hardcoding: 10%
- No String Tricks: 10%

Submission has:
- Perfect output (60/60)
- Nested loops (20/20)
- No hardcoding (10/10)
- Uses string trick (0/10)

Final Grade: 90%
```

---

## Tips

### 1. Start Simple
Begin with output-only grading, then add code quality checks:
```json
{
  "rubric": {
    "outputCorrectness": 100
  }
}
```

### 2. Test Your Config
Run the test runner after creating config to ensure it works.

### 3. Adjust Weights
Experiment with different weight distributions:
- Heavy output: 80% output, 20% quality
- Balanced: 60% output, 40% quality
- Code-focused: 40% output, 60% quality

### 4. Use Expected Grades
Add `expectedGrades` to verify the grading logic is correct:
```json
"expectedGrades": {
  "perfect.java": 100,
  "partial.java": 75,
  "wrong.java": 0
}
```

The system will show ✅ or ⚠️ if actual grade matches expected.

---

## Troubleshooting

### "No test cases found"
- Ensure `test-cases/` directory exists
- Ensure each test case has its own subdirectory

### "No test-config.json found"
- Create `test-config.json` in the test case directory
- Check spelling and location

### "No submissions folder found"
- Create `submissions/` directory inside test case
- Check spelling (must be lowercase)

### Compilation errors
- Ensure Java files have correct class names
- Check for syntax errors in student code
- Class name must match filename

### Wrong grades
- Review rubric weights (should sum to 100)
- Check `requirements` patterns are correct
- Verify `expectedOutput` matches exactly (including newlines)

---

## Advanced Usage

### Testing Multiple Languages (Future)
The system is designed to support multiple languages. Currently supports Java.

### Custom Analysis Rules (Future)
You can extend `analyzeCodeQuality()` in `test-runner.js` to add custom checks.

### Batch Testing
Test multiple cases at once - the runner automatically finds all test cases.

---

## FAQ

**Q: Can I have multiple test cases?**  
A: Yes! Create multiple directories in `test-cases/`, each with its own config and submissions.

**Q: Do I need to write a new script for each assignment?**  
A: No! Just create a new directory with config and submissions. The unified runner handles everything.

**Q: How do I test without expected grades?**  
A: Simply omit the `expectedGrades` field. The system will still grade submissions.

**Q: Can I test a single test case?**  
A: Yes, you can modify `test-runner.js` to target specific test cases, or just have one test case in the directory.

**Q: What if output has trailing spaces or different line endings?**  
A: The system normalizes line endings (CRLF → LF) and trims whitespace automatically.

---

## Next Steps

1. ✅ Create your first test case
2. ✅ Run `node test-runner.js`
3. ✅ Review results
4. ✅ Adjust rubric as needed
5. ✅ Add more submissions to test edge cases

Happy testing! 🎉
