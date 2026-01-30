/**
 * JavaScript Test Runner
 * Executes student code and runs test cases
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * Run a single test case
 * @param {string} filePath - Path to the student's code file
 * @param {object} testCase - Test case definition
 * @returns {Promise<object>} Test result
 */
async function runTestCase(filePath, testCase) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    
    // Prepare input if provided
    const input = testCase.input || '';
    
    // Execute the code
    const process = spawn('node', [filePath], {
      timeout: 5000 // 5 second timeout
    });
    
    // Provide input if specified
    if (input) {
      process.stdin.write(input);
      process.stdin.end();
    }
    
    // Capture stdout
    process.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    // Capture stderr
    process.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    // Handle completion
    process.on('close', (exitCode) => {
      const executionTime = Date.now() - startTime;
      const actualOutput = stdout.trim();
      const expectedOutput = testCase.expectedOutput.trim();
      
      resolve({
        testName: testCase.name,
        passed: actualOutput === expectedOutput && exitCode === 0,
        expectedOutput,
        actualOutput,
        input,
        exitCode,
        executionTime,
        stderr: stderr.trim(),
        error: exitCode !== 0 ? stderr.trim() : null
      });
    });
    
    // Handle errors
    process.on('error', (error) => {
      const executionTime = Date.now() - startTime;
      resolve({
        testName: testCase.name,
        passed: false,
        expectedOutput: testCase.expectedOutput.trim(),
        actualOutput: '',
        input,
        exitCode: -1,
        executionTime,
        stderr: error.message,
        error: error.message
      });
    });
  });
}

/**
 * Run all test cases
 * @param {string} filePath - Path to the student's code file
 * @param {array} testCases - Array of test case objects
 * @returns {Promise<object>} Results summary
 */
async function runAllTests(filePath, testCases) {
  const results = [];
  
  // Validate file exists
  if (!fs.existsSync(filePath)) {
    return {
      success: false,
      error: `File not found: ${filePath}`,
      results: []
    };
  }
  
  // Run each test case
  for (const testCase of testCases) {
    const result = await runTestCase(filePath, testCase);
    results.push(result);
  }
  
  // Calculate summary
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  const percentage = total > 0 ? Math.round((passed / total) * 100) : 0;
  
  return {
    success: true,
    totalTests: total,
    passedTests: passed,
    failedTests: total - passed,
    passPercentage: percentage,
    results
  };
}

/**
 * Run tests from a rubric file
 * @param {string} submissionPath - Path to student code
 * @param {string} rubricPath - Path to rubric JSON file
 * @returns {Promise<object>} Test results
 */
async function runTestsFromRubric(submissionPath, rubricPath) {
  try {
    const rubric = JSON.parse(fs.readFileSync(rubricPath, 'utf8'));
    
    // Find OUTPUT_MATCH rubrics
    const outputRubrics = rubric.rubrics.filter(r => r.type === 'OUTPUT_MATCH');
    
    if (outputRubrics.length === 0) {
      return {
        success: false,
        error: 'No OUTPUT_MATCH rubrics found'
      };
    }
    
    // Collect all test cases
    const testCases = [];
    for (const rubric of outputRubrics) {
      testCases.push(...(rubric.testCases || []));
    }
    
    return await runAllTests(submissionPath, testCases);
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// CLI usage
if (require.main === module) {
  const submissionPath = process.argv[2];
  const rubricPath = process.argv[3];
  
  if (!submissionPath || !rubricPath) {
    console.error('Usage: node test-runner-js.js <submission.js> <rubric.json>');
    process.exit(1);
  }
  
  runTestsFromRubric(submissionPath, rubricPath).then(result => {
    console.log(JSON.stringify(result, null, 2));
  });
}

module.exports = { runTestCase, runAllTests, runTestsFromRubric };
