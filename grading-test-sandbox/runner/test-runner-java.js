/**
 * Java Test Runner
 * Compiles and executes student Java code
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * Compile Java file
 */
async function compileJava(filePath) {
  return new Promise((resolve) => {
    const process = spawn('javac', [filePath]);
    let stderr = '';
    
    process.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    process.on('close', (exitCode) => {
      resolve({
        success: exitCode === 0,
        error: exitCode !== 0 ? stderr : null
      });
    });
    
    process.on('error', (error) => {
      resolve({
        success: false,
        error: `Compilation failed: ${error.message}`
      });
    });
  });
}

/**
 * Run a single test case
 */
async function runTestCase(filePath, testCase) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    
    // Extract class name from file path
    const className = path.basename(filePath, '.java');
    const dir = path.dirname(filePath);
    
    // Prepare input if provided
    const input = testCase.input || '';
    
    // Execute the compiled Java class
    const process = spawn('java', ['-cp', dir, className], {
      timeout: 5000
    });
    
    // Provide input if specified
    if (input) {
      process.stdin.write(input.toString());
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
 */
async function runAllTests(filePath, testCases) {
  // Validate file exists
  if (!fs.existsSync(filePath)) {
    return {
      success: false,
      error: `File not found: ${filePath}`,
      results: []
    };
  }
  
  // Compile Java file first
  const compileResult = await compileJava(filePath);
  
  if (!compileResult.success) {
    return {
      success: false,
      error: `Compilation failed: ${compileResult.error}`,
      results: []
    };
  }
  
  // Run each test case
  const results = [];
  
  for (const testCase of testCases) {
    const result = await runTestCase(filePath, testCase);
    results.push(result);
  }
  
  // Calculate summary
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  const percentage = total > 0 ? Math.round((passed / total) * 100) : 0;
  
  // Clean up compiled class file
  try {
    const className = path.basename(filePath, '.java');
    const classFile = path.join(path.dirname(filePath), `${className}.class`);
    if (fs.existsSync(classFile)) {
      fs.unlinkSync(classFile);
    }
  } catch (e) {
    // Ignore cleanup errors
  }
  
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
    console.error('Usage: node test-runner-java.js <submission.java> <rubric.json>');
    process.exit(1);
  }
  
  runTestsFromRubric(submissionPath, rubricPath).then(result => {
    console.log(JSON.stringify(result, null, 2));
  });
}

module.exports = { runTestCase, runAllTests, runTestsFromRubric, compileJava };
