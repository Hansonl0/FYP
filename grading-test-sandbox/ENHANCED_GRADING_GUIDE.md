# Enhanced Grading System - Implementation Guide

## Overview

This enhanced grading system implements the research paper: **"Automatic Grading of Programming Assignments: An Approach Based on Formal Semantics"** by Xiao Liu et al.

### Key Improvements Over Traditional Test-Based Grading

| Feature | Traditional Grading | Enhanced Grading (Paper's Approach) |
|---------|-------------------|----------------------------------|
| **Detection Method** | Output comparison only | Output + Path deviation detection |
| **Test Generation** | Manual test cases | Automatic boundary test generation |
| **Feedback** | "Test X failed" | Specific counterexamples with inputs |
| **False Negatives** | Common (11 found in paper) | Zero (98.62% accuracy) |
| **Edge Cases** | Often missed | Automatically tested (a=b, b=c, etc.) |
| **Equivalent Code** | May fail | Handles trace splitting |

## Architecture

```
Enhanced Grading System
│
├── Path Deviation Detector
│   ├── Symbolic Execution
│   ├── Path Formula Construction (Fr, Fs)
│   ├── Deviation Detection: ∃x.(Fs(x) ∧ ¬Fr(x)) ∨ (¬Fs(x) ∧ Fr(x))
│   └── Equivalence Checking: (Or ≠ Od) ∧ (Fd ∧ Fr)
│
├── Boundary Test Generator
│   ├── Variable Extraction
│   ├── Boundary Value Analysis
│   └── Equal-Value Test Cases (a=b scenarios)
│
├── Enhanced Test Runner
│   ├── Traditional Output Testing
│   ├── Path Deviation Analysis
│   └── Counterexample Generation
│
└── Feedback Generator
    ├── Specific Error Messages
    ├── Counterexample Presentation
    └── Actionable Suggestions
```

## Core Concepts from the Paper

### 1. Path Deviation Detection

**Problem:** Traditional testing only checks outputs. Students can write logically incorrect code that passes simple tests.

**Solution:** Compare execution paths between reference and submission.

**Formula:**
```
∃x.(Fs(x) ∧ ¬Fr(x)) ∨ (¬Fs(x) ∧ Fr(x))
```
Where:
- `Fr` = Path formula for reference implementation
- `Fs` = Path formula for student submission
- `x` = Input that causes deviation

**Example:**
```javascript
// Reference
if (a >= b && a >= c) return a;

// Student
if (a > b && a > c) return a;

// Deviation found at input: {a: 5, b: 5, c: 3}
```

### 2. Symbolic Execution

Instead of running code with concrete values, we analyze it symbolically:

```javascript
// Code
if (a >= b && a >= c) return a;

// Symbolic path constraint
Fr = (a >= b) && (a >= c)

// If satisfied, program returns 'a'
```

### 3. Trace Splitting (False Positive Handling)

**Problem:** Different paths might produce same output (false positives).

**Solution:** Check path equivalence with formula:
```
(Or ≠ Od) ∧ (Fd ∧ Fr)
```

**Example:**
```javascript
// Reference
if (a >= b) return a;

// Student  
if (a > b) return a;
else if (a == b) return a;

// Different paths, but equivalent output
// System detects this and marks as correct
```

### 4. Boundary Test Generation

Automatically generates edge cases:
- Equal values: `a = b`, `b = c`, `a = c`
- Off-by-one: `a + 1`, `a - 1`
- Zero/negative: `0`, `-1`
- All combinations

## Usage

### Basic Usage

```javascript
const { runEnhancedGrading } = require('./runner/enhanced-test-runner');

const result = await runEnhancedGrading({
  referenceFile: './reference.js',
  submissionFile: './student-submission.js',
  testCases: [
    { a: 5, b: 3, c: 2 },
    { a: 1, b: 9, c: 4 }
  ],
  language: 'javascript',
  generateBoundary: true  // Auto-generate boundary tests
});

console.log(result.feedback);
```

### Running the Demo

```bash
cd grading-test-sandbox
node scripts/test-enhanced-grading.js
```

This demonstrates:
- ✅ Correct submission detection
- ✅ Boundary condition handling
- ✅ Trace splitting detection
- ✅ Counterexample generation
- ✅ Detailed feedback

### Advanced Usage

#### Manual Path Deviation Detection

```javascript
const { detectPathDeviation } = require('./grading-engine/path-deviation-detector');

const deviation = detectPathDeviation(
  referenceCode,
  submissionCode,
  { a: 5, b: 3, c: 2 }
);

if (deviation.deviationFound) {
  console.log('Error found with input:', deviation.counterexample);
  console.log('Type:', deviation.type);
  console.log('Details:', deviation.details);
}
```

#### Custom Boundary Generation

```javascript
const { generateBoundaryTests } = require('./grading-engine/path-deviation-detector');

const variables = ['a', 'b', 'c'];
const originalInput = { a: 5, b: 3, c: 2 };

const boundaryTests = generateBoundaryTests(variables, originalInput);
// Returns: [
//   { a: 5, b: 3, c: 2 },
//   { a: 6, b: 3, c: 2 },
//   { a: 4, b: 3, c: 2 },
//   { a: 0, b: 3, c: 2 },
//   { a: 5, b: 5, c: 2 },  // a = b
//   { a: 5, b: 3, c: 5 },  // a = c
//   ...
// ]
```

## Implementation Details

### File Structure

```
grading-test-sandbox/
├── grading-engine/
│   ├── path-deviation-detector.js  # NEW: Path deviation detection
│   ├── rubric-processor.js
│   └── score-calculator.js
├── runner/
│   ├── enhanced-test-runner.js     # NEW: Enhanced runner
│   ├── test-runner-js.js
│   ├── test-runner-py.py
│   └── test-runner-java.js
├── scripts/
│   ├── test-enhanced-grading.js    # NEW: Demo script
│   └── test-grading.js
├── analyzer/
│   ├── javascript-analyzer.js
│   ├── python-analyzer.py
│   └── java-analyzer.js
└── ENHANCED_GRADING_GUIDE.md       # This file
```

### Key Functions

#### 1. `detectPathDeviation(referenceCode, submissionCode, testInput)`

Detects semantic differences in execution paths.

**Returns:**
```javascript
{
  success: true,
  deviationFound: true,
  type: 'PATH_DEVIATION',
  counterexample: { a: 5, b: 5, c: 3 },
  details: {
    message: 'Execution paths deviate',
    referenceFormula: '(a >= b) && (a >= c)',
    submissionFormula: '(a > b) && (a > c)'
  }
}
```

#### 2. `symbolicExecution(code, testInput)`

Performs symbolic execution to extract path constraints.

**Returns:**
```javascript
{
  success: true,
  pathTrace: [...],
  pathConditions: [
    { condition: 'a >= b', satisfied: true },
    { condition: 'a >= c', satisfied: true }
  ],
  output: 'a',
  formula: '(a >= b) && (a >= c)'
}
```

#### 3. `checkPathEquivalence(referenceCode, submissionCode, deviatingInput)`

Checks if different paths produce same output (trace splitting).

**Returns:**
```javascript
{
  equivalent: true,
  reason: 'Different paths produce same output (trace splitting)',
  referenceOutput: 5,
  submissionOutput: 5
}
```

#### 4. `generateBoundaryTests(variables, originalInput)`

Generates boundary test cases automatically.

**Returns:**
```javascript
[
  { a: 5, b: 3, c: 2 },      // Original
  { a: 6, b: 3, c: 2 },      // a + 1
  { a: 4, b: 3, c: 2 },      // a - 1
  { a: 0, b: 3, c: 2 },      // Zero
  { a: 5, b: 5, c: 2 },      // a = b
  { a: 5, b: 3, c: 5 },      // a = c
  { a: 5, b: 2, c: 2 },      // b = c
  // ... more combinations
]
```

## Paper's Results

From the research paper evaluation:

### Metrics
- **Accuracy:** 98.62%
- **False Negatives:** 0 (never marks wrong code as correct)
- **False Positives:** 11 errors found that online judges missed
- **Test Dataset:** 10,270 submissions from CodeChef
- **Average Test Time:** 4-7 seconds per submission

### Comparison

| System | Accuracy | False Negatives | Missed Errors |
|--------|----------|----------------|---------------|
| **Traditional (CodeChef)** | ~92% | 11 found | Yes |
| **Enhanced (Paper)** | 98.62% | 0 | No |

## Advantages

### 1. **No False Negatives**
The system never marks incorrect code as correct. This is critical for education.

### 2. **Automatic Counterexamples**
Instead of "Test 5 failed", students see:
```
❌ Error found with input: {a: 5, b: 5, c: 3}
   Expected: 5
   Your output: 3
   
💡 Tip: Your code fails when a = b. 
   Consider using >= instead of >
```

### 3. **Boundary Testing**
Automatically finds edge cases that instructors might miss:
- Equal values (`a == b`)
- Zero/negative values
- Maximum/minimum values

### 4. **Semantic Analysis**
Detects logic errors, not just output errors:
```javascript
// Both return 5 for input {5, 3, 2}
// But student code has logic error:

// Reference
if (a >= b && a >= c) return a;

// Student (WRONG)
if (a > b && b < c) return a;  // Wrong condition!

// System detects path deviation
```

### 5. **Resilient to Code Variations**
Handles:
- Different variable names
- Statement reordering
- Loop unwinding
- Instruction splitting
- Trace splitting

## Limitations

### 1. **Language Support**
- Full support: JavaScript (with symbolic execution)
- Partial support: Python, Java (output testing only)

### 2. **Complexity**
- Best for introductory programming problems
- May timeout on very complex code (current limit: 5 minutes)

### 3. **Symbolic Execution Constraints**
- Cannot handle all language features perfectly
- Limited by constraint solver capabilities

## Future Enhancements

### Planned Improvements

1. **SMT Solver Integration**
   - Replace simple evaluation with Z3 or STP
   - More accurate constraint solving

2. **Multi-Language Symbolic Execution**
   - Python symbolic execution
   - Java bytecode analysis

3. **Grading Rubrics**
   - Assign partial credit based on path coverage
   - Distance metrics between implementations

4. **Performance Optimization**
   - Caching of symbolic execution results
   - Parallel test execution

## Integration with Main Platform

### Backend Integration

```javascript
// In grading.service.ts
const { runEnhancedGrading } = require('../grading-test-sandbox/runner/enhanced-test-runner');

async function gradeSubmission(submission, assignment) {
  const result = await runEnhancedGrading({
    referenceFile: assignment.referenceImplementation,
    submissionFile: submission.file,
    testCases: assignment.testCases,
    language: assignment.language,
    generateBoundary: true
  });
  
  return {
    score: result.testResults.passPercentage,
    grade: getLetterGrade(result.testResults.passPercentage),
    feedback: result.feedback,
    counterexamples: result.testResults.counterexamples,
    pathDeviations: result.testResults.pathDeviations
  };
}
```

### Frontend Display

```tsx
// Enhanced feedback component
<GradingResults>
  <Score>{result.score}%</Score>
  <Grade>{result.grade}</Grade>
  
  {result.counterexamples.length > 0 && (
    <CounterexamplesSection>
      <h3>🔍 Counterexamples Found:</h3>
      {result.counterexamples.map((ce, idx) => (
        <Counterexample key={idx}>
          <Input>Input: {JSON.stringify(ce.input)}</Input>
          <Expected>Expected: {ce.expected}</Expected>
          <Actual>Your output: {ce.actual}</Actual>
        </Counterexample>
      ))}
    </CounterexamplesSection>
  )}
  
  <Suggestions>
    {result.feedback.suggestions.map((s, idx) => (
      <Suggestion key={idx}>{s}</Suggestion>
    ))}
  </Suggestions>
</GradingResults>
```

## References

**Paper:** "Automatic Grading of Programming Assignments: An Approach Based on Formal Semantics"  
**Authors:** Xiao Liu, Shuai Wang, Pei Wang, and Dinghao Wu  
**Institution:** The Pennsylvania State University  
**Year:** 2019

**Key Citations:**
- Symbolic Execution: King (1976)
- Weakest Precondition: Dijkstra (1997)
- Path Deviation: Brumley et al. (2007)
- White-box Fuzzing: Godefroid et al. (2005)

## Support

For questions or issues:
1. Check the demo: `node scripts/test-enhanced-grading.js`
2. Review examples in `test-submissions-enhanced/`
3. Read the original paper (included as `autograder.pdf`)

---

**Last Updated:** January 30, 2026  
**Version:** 1.0.0
