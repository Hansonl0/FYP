/**
 * Auto-Grading Test Runner for JavaScript
 * 
 * This script runs student code against test cases provided by the platform.
 * It's automatically added to student repositories when assignments are created.
 */

const fs = require('fs');
const path = require('path');

async function runTests() {
  try {
    // Read test cases from tests.json (created by GitHub Actions workflow)
    const testsContent = fs.readFileSync('tests.json', 'utf8');
    const tests = JSON.parse(testsContent);
    const results = [];

    console.log('='.repeat(60));
    console.log('AUTO-GRADING TEST RUNNER');
    console.log('='.repeat(60));
    console.log();

    // Try to find and import the student's solution
    let solution;
    const possibleFiles = ['index.js', 'solution.js', 'main.js', 'app.js'];
    
    for (const file of possibleFiles) {
      if (fs.existsSync(file)) {
        console.log(`Found solution file: ${file}`);
        solution = require(`./${file}`);
        break;
      }
    }

    if (!solution) {
      console.error('ERROR: No solution file found!');
      console.error(`Expected one of: ${possibleFiles.join(', ')}`);
      process.exit(1);
    }

    // Determine which function to test
    let testFunction;
    if (typeof solution === 'function') {
      testFunction = solution;
    } else if (typeof solution.default === 'function') {
      testFunction = solution.default;
    } else if (typeof solution.solve === 'function') {
      testFunction = solution.solve;
    } else {
      // Try to find any exported function
      const exportedFunctions = Object.keys(solution).filter(
        key => typeof solution[key] === 'function'
      );
      if (exportedFunctions.length > 0) {
        testFunction = solution[exportedFunctions[0]];
        console.log(`Using function: ${exportedFunctions[0]}`);
      }
    }

    if (!testFunction) {
      console.error('ERROR: No function found to test!');
      console.error('Please export a function from your solution file.');
      process.exit(1);
    }

    // Run each test case
    for (const test of tests) {
      console.log(`\nTest: ${test.name}`);
      console.log('-'.repeat(60));

      try {
        // Parse input (handle JSON strings)
        let input = test.input;
        try {
          input = JSON.parse(test.input);
        } catch (e) {
          // Input is not JSON, use as-is
        }

        // Run the student's function
        const startTime = Date.now();
        const output = await testFunction(input);
        const executionTime = Date.now() - startTime;

        // Convert output to string for comparison
        const outputStr = typeof output === 'object' ? JSON.stringify(output) : String(output);
        const expectedStr = String(test.expectedOutput);

        const passed = outputStr === expectedStr;

        console.log(`Input:    ${JSON.stringify(input)}`);
        console.log(`Expected: ${expectedStr}`);
        console.log(`Got:      ${outputStr}`);
        console.log(`Time:     ${executionTime}ms`);
        console.log(`Status:   ${passed ? '✓ PASS' : '✗ FAIL'}`);

        results.push({
          name: test.name,
          passed,
          expected: expectedStr,
          actual: outputStr,
          executionTime,
        });
      } catch (error) {
        console.error(`ERROR: ${error.message}`);
        console.error(error.stack);
        
        results.push({
          name: test.name,
          passed: false,
          error: error.message,
          expected: test.expectedOutput,
          actual: null,
        });
      }
    }

    // Summary
    console.log();
    console.log('='.repeat(60));
    console.log('SUMMARY');
    console.log('='.repeat(60));
    const passedCount = results.filter(r => r.passed).length;
    const totalCount = results.length;
    console.log(`Passed: ${passedCount}/${totalCount} tests`);
    console.log('='.repeat(60));

    // Save results to file for GitHub Actions to parse
    fs.writeFileSync('results.json', JSON.stringify(results, null, 2));

    // Exit with appropriate code
    process.exit(passedCount === totalCount ? 0 : 1);
  } catch (error) {
    console.error('FATAL ERROR:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

runTests().catch(console.error);
