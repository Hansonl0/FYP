# Instructor Guide: Auto-Grading Configuration

## Overview

The auto-grading feature allows you to automatically grade student assignments based on rubrics you define. This guide walks you through configuring auto-grading for your assignments.

## Where to Configure Auto-Grading

You can configure auto-grading in two locations:

1. **Assignment Management Page** (`/courses/:courseId/manage`)
   - Create or edit assignments
   - Configure auto-grading for individual assignments
   - Preview how students will see the assignment

2. **Submission Management Page** (`/submissions`)
   - View and grade student submissions
   - Modify auto-grading configuration for any assignment
   - Trigger auto-grading and view results

## Getting Started

### Step 1: Navigate to Configure Auto-Grading

#### Option A: From Assignment Management
1. Go to **Courses** → Select your course → **Manage Modules & Assignments**
2. Expand the module containing your assignment
3. Click the **"Auto-Grade Config"** button next to the assignment

#### Option B: From Submission Management
1. Go to **Submissions**
2. Click on an assignment to filter submissions for that assignment
3. Click **"Configure Auto-Grading"** in the top right

### Step 2: Enable Auto-Grading

You'll see the Auto-Grading Configuration panel:

1. **Toggle Switch**: Click to enable/disable auto-grading for this assignment
2. **Language Selection**: Choose the programming language
   - JavaScript
   - TypeScript
   - Python
   - Java
   - (More languages can be added)

3. **Timeout (ms)**: Set how long to wait for code execution (default: 60000ms = 60 seconds)

### Step 3: Provide Reference Code

You need to provide the correct/reference implementation:

**Option A: GitHub Repository**
- Paste a GitHub repository URL (e.g., `https://github.com/teacher/assignment-solution`)
- The system will use the code from this repository as the reference

**Option B: Direct Code Paste**
- Paste your reference implementation directly
- Useful for simple solutions or when you don't have a GitHub repo

### Step 4: Create Rubrics

Rubrics define how the assignment will be graded. Each rubric has:

1. **Name**: What you're grading (e.g., "Output Correctness", "Code Quality")
2. **Type**: 
   - `TEST_SUITE`: Automated test case evaluation
   - `OUTPUT_MATCH`: Expected output comparison
   - `CODE_ANALYSIS`: Code quality checks
   - `MANUAL`: Manual grading (no auto-test)

3. **Weight**: How much this rubric counts (must sum to 1.0)
   - Example: 0.8 (80%) for Output Correctness, 0.2 (20%) for Code Quality

4. **Max Score**: Total points for this rubric (e.g., 80)

#### To Add a Rubric:
1. Click **"Add Rubric"** button
2. Fill in the rubric details
3. Click **"Create Rubric"**

### Step 5: Add Test Cases

Test cases define how the code will be evaluated:

#### For TEST_SUITE and OUTPUT_MATCH Rubrics:

1. Click on the rubric to expand it
2. Click **"Add Test Case"**
3. Fill in:
   - **Test Name**: Descriptive name (e.g., "Basic Addition", "Boundary Case")
   - **Input**: JSON format input for your function/code
   - **Expected Output**: JSON format expected output
   - **Description** (optional): What this test is checking
   - **Timeout** (optional): Max time for this test
   - **Weight** (optional): Points for this test within the rubric
   - **Hidden**: Check to hide test before submission

#### For CODE_ANALYSIS Rubrics:
- No test cases needed; the system analyzes code structure and quality

#### For MANUAL Rubrics:
- No test cases; instructor grades manually

#### Example Test Case (JavaScript max function):

```json
// Test Name: "Basic case - larger first"
// Input: {"a": 5, "b": 3}
// Expected Output: 5

// Test Name: "Boundary - equal values"
// Input: {"a": 5, "b": 5}
// Expected Output: 5

// Test Name: "Negative numbers"
// Input: {"a": -5, "b": -10}
// Expected Output: -5
```

### Step 6: Validate and Save

Before saving, the system validates:

- ✓ At least one rubric is defined
- ✓ Rubric weights sum to 1.0 (with small tolerance)
- ✓ All rubrics have test cases (except MANUAL and CODE_ANALYSIS)
- ✓ Reference code or repository is provided

When validation passes, click **"Save Configuration"**.

## Advanced Features

### Import/Export Configuration

1. **Export**: Click **"Export Configuration"** to download configuration as JSON
   - Useful for: Sharing with other instructors, backup, version control

2. **Import**: Click **"Import Configuration"** to load from JSON file
   - Useful for: Reusing configuration from similar assignments

### Generate Boundary Tests

If enabled, the system can generate:
- **Boundary Tests**: Edge cases for your input ranges
- **Counterexamples**: Cases where incorrect solutions would fail

These are automatically created to improve test coverage.

## Configuration Examples

### Example 1: Simple Function (JavaScript)

```
Rubric 1: Output Correctness
  - Type: TEST_SUITE
  - Weight: 0.8 (80 points)
  - Test Cases:
    1. Basic case: max(5, 3) = 5
    2. Boundary: max(5, 5) = 5
    3. Negative: max(-5, -10) = -5

Rubric 2: Code Quality
  - Type: CODE_ANALYSIS
  - Weight: 0.2 (20 points)
  - No test cases needed
```

### Example 2: Java Program

```
Rubric 1: Unit Tests
  - Type: TEST_SUITE
  - Weight: 0.7 (70 points)
  - Test Cases: Multiple test cases for different methods

Rubric 2: Design & Structure
  - Type: CODE_ANALYSIS
  - Weight: 0.2 (20 points)

Rubric 3: Documentation
  - Type: MANUAL
  - Weight: 0.1 (10 points)
  - Grade manually through the UI
```

### Example 3: Data Processing (Python)

```
Rubric 1: Output Format
  - Type: OUTPUT_MATCH
  - Weight: 0.6 (60 points)
  - Test Cases: Different input datasets

Rubric 2: Performance
  - Type: TEST_SUITE
  - Weight: 0.4 (40 points)
  - Test Cases: Large datasets, edge cases
```

## Testing Auto-Grading

### Before Students Submit:

1. Use **"Preview Student View"** to see how students will view the assignment
2. Submit your own solution to test auto-grading
3. Check that results appear correctly

### When Students Submit:

1. Go to **Submissions** and filter by assignment
2. Click **"Run Auto-Grade"** to trigger auto-grading
3. View **Results** showing:
   - Auto-grade score
   - Test results (passed/failed)
   - Error messages if tests fail
   - Counterexamples (if generated)

## Modifying Configuration

You can update configuration at any time:

1. Navigate to **Submissions** for the assignment
2. Click **"Configure Auto-Grading"**
3. Modify:
   - Enable/disable auto-grading
   - Add/remove rubrics
   - Add/remove test cases
   - Adjust weights
4. Click **"Save Configuration"**

**Note**: Changes apply to future submissions. Past results are not recalculated.

## Common Issues

### "Rubric weights must sum to 1.0"
- Check that all rubric weights add up to 1.0
- Example: 0.4 + 0.3 + 0.3 = 1.0 ✓
- Example: 0.8 + 0.1 + 0.1 = 0.99 ✗ (needs 0.8 + 0.1 + 0.1 = 1.0)

### "All rubrics must have at least one test case"
- Add test cases to TEST_SUITE and OUTPUT_MATCH rubrics
- CODE_ANALYSIS and MANUAL rubrics don't need test cases

### Tests are failing unexpectedly
- Check that expected output format matches actual output format
- Test the reference code manually first
- Verify JSON format if using JSON inputs/outputs
- Check timeout - may need to increase for complex code

### Auto-grading not starting
- Ensure auto-grading is enabled (toggle is ON)
- Check that configuration is valid and saved
- Verify reference code compiles/runs without errors
- Check system logs for error details

## Best Practices

### 1. Start Simple
- Begin with a few well-defined test cases
- Add more complex tests as needed
- Test the configuration yourself first

### 2. Use Meaningful Names
```
Good: "Test array of 10 elements"
Bad: "Test 1"

Good: "Boundary case - empty string"
Bad: "Edge case"
```

### 3. Balance Rubrics
- Don't make any rubric weight too high
- Include both correctness and quality rubrics
- Use MANUAL rubrics for subjective criteria

### 4. Hide Complex Tests
- Mark difficult tests as "Hidden"
- Students see simpler tests first
- Encourages learning through iteration

### 5. Test Coverage
- Include: Normal cases, boundary cases, error cases
- Test for common mistakes (off-by-one, wrong operators, etc.)
- Use counterexample generation when available

### 6. Documentation
- Document why each test case exists
- This helps students understand requirements
- Makes future maintenance easier

## FAQ

**Q: Can I change auto-grading after students submit?**
A: Yes, but existing results won't change. New submissions will use the updated configuration.

**Q: How many test cases should I create?**
A: Typically 3-10 per rubric. More tests = better coverage but more setup time.

**Q: What if student code has a different output format?**
A: Adjust your expected output or update the reference code. Re-run auto-grading.

**Q: Can I see which test cases failed?**
A: Yes, click "View Details" on a submission to see test results and error messages.

**Q: How do I grade the MANUAL rubrics?**
A: After auto-grading completes, manually enter scores for MANUAL rubrics through the submission details page.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review this guide for configuration examples
3. Contact your system administrator
4. Check system documentation and deployment guides

## Related Resources

- `AUTO_GRADING_CONFIG_INTEGRATION.md` - Technical integration details
- `DEPLOYMENT_AUTO_GRADING.md` - System deployment and monitoring
- `ARCHITECTURE_SUMMARY.md` - How auto-grading works
