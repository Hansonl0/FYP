/**
 * Demo: Enhanced Grading with Path Deviation Detection
 * Shows the paper's improvements in action
 */

const path = require('path');
const { runEnhancedGrading } = require('../runner/enhanced-test-runner');
const { getLetterGrade } = require('../grading-engine/score-calculator');

// Create test submissions directory
const fs = require('fs');
const submissionsDir = path.join(__dirname, '../test-submissions-enhanced');
if (!fs.existsSync(submissionsDir)) {
  fs.mkdirSync(submissionsDir, { recursive: true });
}

// Create reference implementation (max3 from paper)
const referenceCode = `
function max3(a, b, c) {
  if (a >= b && a >= c) {
    return a;
  } else if (b >= a && b >= c) {
    return b;
  } else {
    return c;
  }
}

// For command line testing
if (require.main === module) {
  const args = process.argv.slice(2);
  const a = parseInt(args[0]);
  const b = parseInt(args[1]);
  const c = parseInt(args[2]);
  console.log(max3(a, b, c));
}

module.exports = { max3 };
`;

// Submission 1: Correct (from paper)
const submission1Code = `
function max3(a, b, c) {
  if (a >= b) {
    if (a >= c) {
      return a;
    } else {
      return c;
    }
  } else {
    if (b >= c) {
      return b;
    } else {
      return c;
    }
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const a = parseInt(args[0]);
  const b = parseInt(args[1]);
  const c = parseInt(args[2]);
  console.log(max3(a, b, c));
}

module.exports = { max3 };
`;

// Submission 2: Correct but uses > instead of >= (from paper - should handle trace splitting)
const submission2Code = `
function max3(a, b, c) {
  if (a > b) {
    if (a > c) {
      return a;
    } else {
      return c;
    }
  } else {
    if (b > c) {
      return b;
    } else {
      return c;
    }
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const a = parseInt(args[0]);
  const b = parseInt(args[1]);
  const c = parseInt(args[2]);
  console.log(max3(a, b, c));
}

module.exports = { max3 };
`;

// Submission 3: Incorrect - misses boundary conditions (from paper)
const submission3Code = `
function max3(a, b, c) {
  if (a > b && a > c) {
    return a;
  } else if (b > a && b > c) {
    return b;
  } else {
    return c;
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const a = parseInt(args[0]);
  const b = parseInt(args[1]);
  const c = parseInt(args[2]);
  console.log(max3(a, b, c));
}

module.exports = { max3 };
`;

// Submission 4: Incorrect - wrong logic (from paper)
const submission4Code = `
function max3(a, b, c) {
  if (a > b && b < c) {
    return a;
  } else if (b > a && a > c) {
    return b;
  } else {
    return c;
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const a = parseInt(args[0]);
  const b = parseInt(args[1]);
  const c = parseInt(args[2]);
  console.log(max3(a, b, c));
}

module.exports = { max3 };
`;

// Save all files
const referenceFile = path.join(submissionsDir, 'reference.js');
const submission1File = path.join(submissionsDir, 'submission1-correct.js');
const submission2File = path.join(submissionsDir, 'submission2-correct-boundary.js');
const submission3File = path.join(submissionsDir, 'submission3-incorrect.js');
const submission4File = path.join(submissionsDir, 'submission4-incorrect.js');

fs.writeFileSync(referenceFile, referenceCode);
fs.writeFileSync(submission1File, submission1Code);
fs.writeFileSync(submission2File, submission2Code);
fs.writeFileSync(submission3File, submission3Code);
fs.writeFileSync(submission4File, submission4Code);

// Test cases (initial - system will generate boundary cases automatically)
const initialTestCases = [
  { a: 5, b: 3, c: 2 },
  { a: 1, b: 9, c: 4 },
  { a: 2, b: 5, c: 8 }
];

async function runDemo() {
  console.log('='.repeat(80));
  console.log('ENHANCED GRADING SYSTEM - Paper Implementation Demo');
  console.log('Based on: "Automatic Grading Using Formal Semantics"');
  console.log('='.repeat(80));
  console.log();
  
  const submissions = [
    { name: 'Submission 1 (Correct)', file: submission1File, expectedResult: 'CORRECT' },
    { name: 'Submission 2 (Correct with >) - Tests Trace Splitting', file: submission2File, expectedResult: 'CORRECT' },
    { name: 'Submission 3 (Incorrect - Boundary Bug)', file: submission3File, expectedResult: 'INCORRECT' },
    { name: 'Submission 4 (Incorrect - Logic Error)', file: submission4File, expectedResult: 'INCORRECT' }
  ];
  
  for (const submission of submissions) {
    console.log('\n' + '='.repeat(80));
    console.log(`Testing: ${submission.name}`);
    console.log(`Expected: ${submission.expectedResult}`);
    console.log('='.repeat(80));
    
    try {
      const result = await runEnhancedGrading({
        referenceFile,
        submissionFile: submission.file,
        testCases: initialTestCases,
        language: 'javascript',
        generateBoundary: true
      });
      
      if (!result.success) {
        console.error('❌ Grading failed:', result.error);
        continue;
      }
      
      const { testResults, feedback } = result;
      
      // Display results
      console.log('\n📊 TEST RESULTS:');
      console.log(`   Tests passed: ${testResults.passedTests}/${testResults.totalTests}`);
      console.log(`   Score: ${testResults.passPercentage}%`);
      console.log(`   Grade: ${getLetterGrade(testResults.passPercentage)}`);
      
      if (testResults.summary) {
        console.log('\n📈 ANALYSIS SUMMARY:');
        console.log(`   Output tests: ${testResults.summary.outputTests.passed}/${testResults.summary.outputTests.total} passed`);
        console.log(`   Path deviations found: ${testResults.summary.pathDeviations.found}`);
        console.log(`   Counterexamples: ${testResults.summary.counterexamples.total}`);
      }
      
      // Display feedback
      console.log('\n💬 FEEDBACK:');
      console.log(`   ${feedback.summary}`);
      
      if (feedback.details.length > 0) {
        console.log('\n🔍 DETAILS:');
        feedback.details.forEach(detail => {
          console.log(`   ${detail}`);
        });
      }
      
      if (feedback.suggestions.length > 0) {
        console.log('\n💡 SUGGESTIONS:');
        feedback.suggestions.forEach((suggestion, idx) => {
          console.log(`   ${idx + 1}. ${suggestion}`);
        });
      }
      
      // Show counterexamples
      if (testResults.counterexamples && testResults.counterexamples.length > 0) {
        console.log('\n🎯 COUNTEREXAMPLES (Paper\'s Key Feature):');
        testResults.counterexamples.slice(0, 3).forEach((ce, idx) => {
          console.log(`   Example ${idx + 1}: Input ${JSON.stringify(ce.input)}`);
          if (ce.expected !== undefined) {
            console.log(`       Expected: ${ce.expected}, Got: ${ce.actual}`);
          }
          if (ce.message) {
            console.log(`       Issue: ${ce.message}`);
          }
        });
      }
      
      // Highlight paper's improvements
      if (testResults.pathDeviations && testResults.pathDeviations.length > 0) {
        console.log('\n⚡ PAPER\'S IMPROVEMENT - Path Deviation Detection:');
        console.log(`   Found ${testResults.pathDeviations.length} semantic difference(s)`);
        testResults.pathDeviations.slice(0, 2).forEach((pd, idx) => {
          console.log(`   Deviation ${idx + 1}: ${pd.type}`);
          console.log(`       Trigger input: ${JSON.stringify(pd.input)}`);
        });
      }
      
      // Final verdict
      const actualResult = testResults.passPercentage === 100 ? 'CORRECT' : 'INCORRECT';
      const match = actualResult === submission.expectedResult ? '✅' : '❌';
      console.log(`\n${match} VERDICT: ${actualResult} (Expected: ${submission.expectedResult})`);
      
    } catch (error) {
      console.error('❌ Error:', error.message);
    }
  }
  
  // Summary
  console.log('\n\n' + '='.repeat(80));
  console.log('DEMO COMPLETE');
  console.log('='.repeat(80));
  console.log('\nKey Features Demonstrated:');
  console.log('✅ 1. Path Deviation Detection - Finds semantic differences in execution paths');
  console.log('✅ 2. Automatic Counterexample Generation - Shows exact inputs that cause failures');
  console.log('✅ 3. Boundary Test Generation - Automatically tests edge cases (a=b, b=c, etc.)');
  console.log('✅ 4. Trace Splitting Detection - Handles equivalent but differently written code');
  console.log('✅ 5. Enhanced Feedback - Provides specific suggestions based on error patterns');
  console.log('\nAs reported in the paper:');
  console.log('- 98.62% accuracy');
  console.log('- Zero false negatives (never marks wrong code as correct)');
  console.log('- Found 11 errors missed by traditional test-based grading');
  console.log('='.repeat(80));
}

// Run the demo
if (require.main === module) {
  runDemo().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

module.exports = { runDemo };
