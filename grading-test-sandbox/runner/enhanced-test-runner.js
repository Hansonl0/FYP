/**
 * Enhanced Test Runner
 * Combines traditional testing with path deviation detection
 * Provides automatic counterexample generation
 */

const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');
const {
  detectPathDeviation,
  gradeWithPathDeviation,
  generateBoundaryTests,
  extractVariables
} = require('../grading-engine/path-deviation-detector');

/**
 * Execute code and capture output
 */
function executeCode(filePath, input, language = 'javascript') {
  try {
    let command;
    let inputStr = '';
    
    // Convert input object to command line args or stdin
    if (typeof input === 'object') {
      inputStr = Object.values(input).join(' ');
    } else {
      inputStr = String(input);
    }
    
    switch (language) {
      case 'javascript':
        command = `node "${filePath}" ${inputStr}`;
        break;
      case 'python':
        command = `python "${filePath}" ${inputStr}`;
        break;
      case 'java':
        const className = path.basename(filePath, '.java');
        const dir = path.dirname(filePath);
        execSync(`javac "${filePath}"`, { cwd: dir });
        command = `java -cp "${dir}" ${className} ${inputStr}`;
        break;
      default:
        throw new Error(`Unsupported language: ${language}`);
    }
    
    const output = execSync(command, {
      timeout: 5000,
      encoding: 'utf8'
    });
    
    return {
      success: true,
      output: output.trim(),
      error: null
    };
    
  } catch (error) {
    return {
      success: false,
      output: null,
      error: error.message
    };
  }
}

/**
 * Generate comprehensive test suite including boundary cases
 */
function generateComprehensiveTests(referenceFile, initialTests) {
  try {
    const code = fs.readFileSync(referenceFile, 'utf8');
    
    // Extract variables from the code
    const variableRegex = /function\s+\w+\s*\(([^)]*)\)/;
    const match = code.match(variableRegex);
    
    if (!match || !match[1]) {
      return initialTests;
    }
    
    const params = match[1].split(',').map(p => p.trim());
    const comprehensiveTests = [...initialTests];
    
    // For each initial test, generate boundary variants
    initialTests.forEach(test => {
      const boundaryTests = generateBoundaryTests(params, test);
      comprehensiveTests.push(...boundaryTests);
    });
    
    // Remove duplicates
    return Array.from(new Set(comprehensiveTests.map(JSON.stringify))).map(JSON.parse);
    
  } catch (error) {
    console.error('Error generating comprehensive tests:', error.message);
    return initialTests;
  }
}

/**
 * Run enhanced tests with path deviation detection
 */
async function runEnhancedTests(referenceFile, submissionFile, testCases, language = 'javascript') {
  const results = {
    testType: 'ENHANCED_WITH_PATH_DEVIATION',
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    results: [],
    pathDeviations: [],
    counterexamples: [],
    success: true
  };
  
  try {
    // Step 1: Traditional output testing
    console.log('Running traditional output tests...');
    
    for (const testCase of testCases) {
      const refResult = executeCode(referenceFile, testCase, language);
      const subResult = executeCode(submissionFile, testCase, language);
      
      results.totalTests++;
      
      const passed = refResult.success && 
                     subResult.success && 
                     refResult.output === subResult.output;
      
      if (passed) {
        results.passedTests++;
      } else {
        results.failedTests++;
        
        // Generate counterexample details
        if (refResult.output !== subResult.output) {
          results.counterexamples.push({
            input: testCase,
            expected: refResult.output,
            actual: subResult.output,
            type: 'OUTPUT_MISMATCH'
          });
        }
      }
      
      results.results.push({
        testCase,
        passed,
        expected: refResult.output,
        actual: subResult.output,
        refError: refResult.error,
        subError: subResult.error
      });
    }
    
    // Step 2: Path deviation detection (only for JavaScript)
    if (language === 'javascript') {
      console.log('Running path deviation detection...');
      
      const referenceCode = fs.readFileSync(referenceFile, 'utf8');
      const submissionCode = fs.readFileSync(submissionFile, 'utf8');
      
      // Test each input for path deviations
      for (const testCase of testCases) {
        const deviation = detectPathDeviation(referenceCode, submissionCode, testCase);
        
        if (deviation.success && deviation.deviationFound) {
          results.pathDeviations.push({
            input: testCase,
            type: deviation.type,
            counterexample: deviation.counterexample,
            details: deviation.details
          });
          
          // Add to counterexamples if not already there
          if (!results.counterexamples.find(ce => JSON.stringify(ce.input) === JSON.stringify(testCase))) {
            results.counterexamples.push({
              input: deviation.counterexample,
              type: 'PATH_DEVIATION',
              message: deviation.details.message,
              referenceFormula: deviation.details.referenceFormula,
              submissionFormula: deviation.details.submissionFormula
            });
          }
        }
      }
    }
    
    // Calculate pass percentage
    results.passPercentage = results.totalTests > 0 
      ? Math.round((results.passedTests / results.totalTests) * 100)
      : 0;
    
    results.summary = {
      outputTests: {
        total: results.totalTests,
        passed: results.passedTests,
        failed: results.failedTests
      },
      pathDeviations: {
        found: results.pathDeviations.length,
        types: [...new Set(results.pathDeviations.map(pd => pd.type))]
      },
      counterexamples: {
        total: results.counterexamples.length,
        types: [...new Set(results.counterexamples.map(ce => ce.type))]
      }
    };
    
    return results;
    
  } catch (error) {
    return {
      ...results,
      success: false,
      error: error.message
    };
  }
}

/**
 * Generate detailed feedback with counterexamples
 */
function generateDetailedFeedback(testResults) {
  const feedback = {
    status: testResults.passPercentage === 100 ? 'PASSED' : 'FAILED',
    score: testResults.passPercentage,
    summary: '',
    details: [],
    suggestions: []
  };
  
  // Generate summary
  if (testResults.passPercentage === 100) {
    feedback.summary = '✅ All tests passed! Your solution is correct.';
  } else {
    feedback.summary = `❌ ${testResults.failedTests} out of ${testResults.totalTests} tests failed.`;
  }
  
  // Add counterexample details
  if (testResults.counterexamples.length > 0) {
    feedback.details.push('🔍 Counterexamples Found:');
    
    testResults.counterexamples.forEach((ce, idx) => {
      feedback.details.push(`\nCounterexample ${idx + 1}:`);
      feedback.details.push(`  Input: ${JSON.stringify(ce.input)}`);
      
      if (ce.type === 'OUTPUT_MISMATCH') {
        feedback.details.push(`  Expected: ${ce.expected}`);
        feedback.details.push(`  Your output: ${ce.actual}`);
        feedback.suggestions.push('Check your logic for this input case');
      } else if (ce.type === 'PATH_DEVIATION') {
        feedback.details.push(`  Issue: ${ce.message}`);
        feedback.suggestions.push('Your code takes a different execution path than expected');
      }
    });
  }
  
  // Add path deviation insights
  if (testResults.pathDeviations && testResults.pathDeviations.length > 0) {
    feedback.details.push('\n⚠️ Path Deviations Detected:');
    
    testResults.pathDeviations.forEach((pd, idx) => {
      feedback.details.push(`\nDeviation ${idx + 1}:`);
      feedback.details.push(`  Type: ${pd.type}`);
      feedback.details.push(`  Test input: ${JSON.stringify(pd.input)}`);
      
      if (pd.details.message) {
        feedback.details.push(`  Details: ${pd.details.message}`);
      }
    });
    
    feedback.suggestions.push('Review your conditional statements and comparison operators');
    feedback.suggestions.push('Pay special attention to boundary conditions (e.g., when values are equal)');
  }
  
  // Add specific suggestions based on error patterns
  if (testResults.counterexamples.some(ce => 
      ce.input && Object.values(ce.input).some((v, i, arr) => v === arr[i + 1]))) {
    feedback.suggestions.push('⚠️ Your code may fail when input values are equal (e.g., a == b)');
    feedback.suggestions.push('💡 Tip: Use >= or <= instead of > or < for boundary cases');
  }
  
  return feedback;
}

/**
 * Main enhanced testing function
 */
async function runEnhancedGrading(options) {
  const {
    referenceFile,
    submissionFile,
    testCases,
    language = 'javascript',
    generateBoundary = true
  } = options;
  
  // Generate comprehensive test suite if enabled
  const allTests = generateBoundary 
    ? generateComprehensiveTests(referenceFile, testCases)
    : testCases;
  
  console.log(`Generated ${allTests.length} test cases (${testCases.length} original + ${allTests.length - testCases.length} boundary cases)`);
  
  // Run enhanced tests
  const testResults = await runEnhancedTests(referenceFile, submissionFile, allTests, language);
  
  // Generate feedback
  const feedback = generateDetailedFeedback(testResults);
  
  return {
    success: testResults.success,
    testResults,
    feedback,
    timestamp: new Date().toISOString()
  };
}

module.exports = {
  executeCode,
  runEnhancedTests,
  generateComprehensiveTests,
  generateDetailedFeedback,
  runEnhancedGrading
};
