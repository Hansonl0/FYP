# Testing Plan: Enhanced Grading System

## Overview

Before integrating the enhanced grading system into production, follow this comprehensive testing plan to ensure reliability, accuracy, and performance.

## Phase 1: Unit Testing (Day 1)

### 1.1 Test Path Deviation Detector

```bash
# Create test file
node scripts/test-path-deviation.js
```

Create `scripts/test-path-deviation.js`:
```javascript
const { 
  detectPathDeviation, 
  generateBoundaryTests,
  checkPathEquivalence 
} = require('../grading-engine/path-deviation-detector');

console.log('Testing Path Deviation Detector...\n');

// Test 1: Identical code (should find no deviation)
const code1 = `
function max(a, b) {
  if (a >= b) return a;
  return b;
}
`;

const result1 = detectPathDeviation(code1, code1, { a: 5, b: 3 });
console.assert(!result1.deviationFound, 'PASS: Identical code has no deviation');

// Test 2: Different operators (should find deviation)
const code2 = `
function max(a, b) {
  if (a > b) return a;
  return b;
}
`;

const result2 = detectPathDeviation(code1, code2, { a: 5, b: 3 });
console.log('Deviation result:', result2.deviationFound ? 'FOUND' : 'NOT FOUND');

// Test 3: Boundary test generation
const boundaries = generateBoundaryTests(['a', 'b'], { a: 5, b: 3 });
console.log(`\nGenerated ${boundaries.length} boundary tests`);
console.assert(boundaries.length > 5, 'PASS: Boundary tests generated');

console.log('\n✅ Path Deviation Detector tests complete');
```

### 1.2 Test Enhanced Test Runner

```bash
node scripts/test-runner-unit.js
```

Create `scripts/test-runner-unit.js`:
```javascript
const { 
  executeCode, 
  generateComprehensiveTests 
} = require('../runner/enhanced-test-runner');
const fs = require('fs');

console.log('Testing Enhanced Test Runner...\n');

// Create simple test file
const testCode = `
const args = process.argv.slice(2);
const a = parseInt(args[0]);
const b = parseInt(args[1]);
console.log(Math.max(a, b));
`;

fs.writeFileSync('temp-test.js', testCode);

// Test execution
const result = executeCode('temp-test.js', { a: 5, b: 3 });
console.log('Execution result:', result);
console.assert(result.success, 'PASS: Code execution works');
console.assert(result.output === '5', 'PASS: Correct output');

// Cleanup
fs.unlinkSync('temp-test.js');

console.log('\n✅ Test Runner unit tests complete');
```

Run tests:
```bash
node scripts/test-path-deviation.js
node scripts/test-runner-unit.js
```

## Phase 2: Integration Testing (Day 2)

### 2.1 Test Real-World Scenarios

Create diverse test cases covering:

```bash
node scripts/test-real-scenarios.js
```

Create `scripts/test-real-scenarios.js`:
```javascript
const { runEnhancedGrading } = require('../runner/enhanced-test-runner');
const fs = require('fs');
const path = require('path');

const scenarios = [
  {
    name: 'Simple Max Function',
    reference: `
function max(a, b) {
  return a >= b ? a : b;
}
if (require.main === module) {
  const args = process.argv.slice(2);
  console.log(max(parseInt(args[0]), parseInt(args[1])));
}
    `,
    correct: `
function max(a, b) {
  if (a > b) return a;
  if (a < b) return b;
  return a; // Equal case
}
if (require.main === module) {
  const args = process.argv.slice(2);
  console.log(max(parseInt(args[0]), parseInt(args[1])));
}
    `,
    incorrect: `
function max(a, b) {
  if (a > b) return a;
  return b;
}
if (require.main === module) {
  const args = process.argv.slice(2);
  console.log(max(parseInt(args[0]), parseInt(args[1])));
}
    `,
    testCases: [
      { a: 5, b: 3 },
      { a: 2, b: 8 }
    ]
  },
  
  {
    name: 'Factorial Function',
    reference: `
function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}
if (require.main === module) {
  console.log(factorial(parseInt(process.argv[2])));
}
    `,
    correct: `
function factorial(n) {
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}
if (require.main === module) {
  console.log(factorial(parseInt(process.argv[2])));
}
    `,
    incorrect: `
function factorial(n) {
  if (n < 1) return 1; // Bug: should be <= 1
  return n * factorial(n - 1);
}
if (require.main === module) {
  console.log(factorial(parseInt(process.argv[2])));
}
    `,
    testCases: [
      { n: 5 },
      { n: 0 }
    ]
  }
];

async function runScenarioTests() {
  const results = [];
  
  for (const scenario of scenarios) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Testing: ${scenario.name}`);
    console.log('='.repeat(60));
    
    // Save files
    const refFile = `temp-ref-${Date.now()}.js`;
    const correctFile = `temp-correct-${Date.now()}.js`;
    const incorrectFile = `temp-incorrect-${Date.now()}.js`;
    
    fs.writeFileSync(refFile, scenario.reference);
    fs.writeFileSync(correctFile, scenario.correct);
    fs.writeFileSync(incorrectFile, scenario.incorrect);
    
    try {
      // Test correct submission
      const correctResult = await runEnhancedGrading({
        referenceFile: refFile,
        submissionFile: correctFile,
        testCases: scenario.testCases,
        language: 'javascript',
        generateBoundary: true
      });
      
      // Test incorrect submission
      const incorrectResult = await runEnhancedGrading({
        referenceFile: refFile,
        submissionFile: incorrectFile,
        testCases: scenario.testCases,
        language: 'javascript',
        generateBoundary: true
      });
      
      const passed = 
        correctResult.testResults.passPercentage === 100 &&
        incorrectResult.testResults.passPercentage < 100;
      
      console.log(`\nCorrect Submission: ${correctResult.testResults.passPercentage}%`);
      console.log(`Incorrect Submission: ${incorrectResult.testResults.passPercentage}%`);
      console.log(`Result: ${passed ? '✅ PASS' : '❌ FAIL'}`);
      
      results.push({
        scenario: scenario.name,
        passed,
        correctScore: correctResult.testResults.passPercentage,
        incorrectScore: incorrectResult.testResults.passPercentage
      });
      
    } finally {
      // Cleanup
      [refFile, correctFile, incorrectFile].forEach(f => {
        if (fs.existsSync(f)) fs.unlinkSync(f);
      });
    }
  }
  
  // Summary
  console.log(`\n\n${'='.repeat(60)}`);
  console.log('SUMMARY');
  console.log('='.repeat(60));
  results.forEach(r => {
    console.log(`${r.passed ? '✅' : '❌'} ${r.scenario}: Correct=${r.correctScore}%, Incorrect=${r.incorrectScore}%`);
  });
  
  const passedCount = results.filter(r => r.passed).length;
  console.log(`\nOverall: ${passedCount}/${results.length} scenarios passed`);
}

runScenarioTests().catch(console.error);
```

Run:
```bash
node scripts/test-real-scenarios.js
```

### 2.2 Edge Case Testing

Test specific edge cases:

```bash
node scripts/test-edge-cases.js
```

Create `scripts/test-edge-cases.js`:
```javascript
const { runEnhancedGrading } = require('../runner/enhanced-test-runner');
const fs = require('fs');

const edgeCases = [
  {
    name: 'Equal Values Test (a = b)',
    testCases: [
      { a: 5, b: 5, c: 3 },
      { a: 5, b: 3, c: 5 },
      { a: 3, b: 5, c: 5 }
    ]
  },
  {
    name: 'All Equal Values (a = b = c)',
    testCases: [
      { a: 5, b: 5, c: 5 }
    ]
  },
  {
    name: 'Zero and Negative Values',
    testCases: [
      { a: 0, b: 5, c: 3 },
      { a: -5, b: 3, c: 2 },
      { a: -5, b: -3, c: -10 }
    ]
  },
  {
    name: 'Large Values',
    testCases: [
      { a: 1000000, b: 999999, c: 1000001 }
    ]
  }
];

async function testEdgeCases() {
  const reference = `
function max3(a, b, c) {
  if (a >= b && a >= c) return a;
  if (b >= a && b >= c) return b;
  return c;
}
if (require.main === module) {
  const args = process.argv.slice(2);
  console.log(max3(parseInt(args[0]), parseInt(args[1]), parseInt(args[2])));
}
  `;
  
  const buggyCode = `
function max3(a, b, c) {
  if (a > b && a > c) return a;
  if (b > a && b > c) return b;
  return c;
}
if (require.main === module) {
  const args = process.argv.slice(2);
  console.log(max3(parseInt(args[0]), parseInt(args[1]), parseInt(args[2])));
}
  `;
  
  fs.writeFileSync('temp-ref.js', reference);
  fs.writeFileSync('temp-buggy.js', buggyCode);
  
  try {
    for (const edgeCase of edgeCases) {
      console.log(`\nTesting: ${edgeCase.name}`);
      
      const result = await runEnhancedGrading({
        referenceFile: 'temp-ref.js',
        submissionFile: 'temp-buggy.js',
        testCases: edgeCase.testCases,
        language: 'javascript',
        generateBoundary: false // Test specific cases only
      });
      
      console.log(`  Score: ${result.testResults.passPercentage}%`);
      console.log(`  Counterexamples: ${result.testResults.counterexamples.length}`);
      
      if (result.testResults.counterexamples.length > 0) {
        console.log(`  ✅ Bug detected in edge case`);
      }
    }
  } finally {
    fs.unlinkSync('temp-ref.js');
    fs.unlinkSync('temp-buggy.js');
  }
}

testEdgeCases().catch(console.error);
```

## Phase 3: Performance Testing (Day 3)

### 3.1 Test Execution Time

```bash
node scripts/test-performance.js
```

Create `scripts/test-performance.js`:
```javascript
const { runEnhancedGrading } = require('../runner/enhanced-test-runner');
const fs = require('fs');

async function performanceTest() {
  const reference = `
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}
if (require.main === module) {
  console.log(fibonacci(parseInt(process.argv[2])));
}
  `;
  
  fs.writeFileSync('temp-perf.js', reference);
  
  const testCases = [
    { n: 5 },
    { n: 10 },
    { n: 15 }
  ];
  
  console.log('Performance Test\n');
  
  const iterations = 5;
  const times = [];
  
  for (let i = 0; i < iterations; i++) {
    const start = Date.now();
    
    await runEnhancedGrading({
      referenceFile: 'temp-perf.js',
      submissionFile: 'temp-perf.js',
      testCases,
      language: 'javascript',
      generateBoundary: true
    });
    
    const elapsed = Date.now() - start;
    times.push(elapsed);
    console.log(`Iteration ${i + 1}: ${elapsed}ms`);
  }
  
  const avgTime = times.reduce((a, b) => a + b) / times.length;
  const maxTime = Math.max(...times);
  const minTime = Math.min(...times);
  
  console.log(`\nResults:`);
  console.log(`  Average: ${avgTime.toFixed(0)}ms`);
  console.log(`  Min: ${minTime}ms`);
  console.log(`  Max: ${maxTime}ms`);
  console.log(`\n${avgTime < 10000 ? '✅' : '⚠️'} Performance ${avgTime < 10000 ? 'acceptable' : 'needs optimization'}`);
  
  fs.unlinkSync('temp-perf.js');
}

performanceTest().catch(console.error);
```

### 3.2 Stress Test

Test with many test cases:

```bash
node scripts/test-stress.js
```

Create `scripts/test-stress.js`:
```javascript
const { runEnhancedGrading } = require('../runner/enhanced-test-runner');
const fs = require('fs');

async function stressTest() {
  const code = `
function sum(a, b) {
  return a + b;
}
if (require.main === module) {
  const args = process.argv.slice(2);
  console.log(sum(parseInt(args[0]), parseInt(args[1])));
}
  `;
  
  fs.writeFileSync('temp-stress.js', code);
  
  // Generate many test cases
  const testCases = [];
  for (let i = 0; i < 50; i++) {
    testCases.push({
      a: Math.floor(Math.random() * 100),
      b: Math.floor(Math.random() * 100)
    });
  }
  
  console.log(`Stress test with ${testCases.length} test cases...\n`);
  
  const start = Date.now();
  const result = await runEnhancedGrading({
    referenceFile: 'temp-stress.js',
    submissionFile: 'temp-stress.js',
    testCases,
    language: 'javascript',
    generateBoundary: false
  });
  const elapsed = Date.now() - start;
  
  console.log(`Completed in ${elapsed}ms`);
  console.log(`Tests: ${result.testResults.totalTests}`);
  console.log(`Pass rate: ${result.testResults.passPercentage}%`);
  console.log(`Average per test: ${(elapsed / result.testResults.totalTests).toFixed(2)}ms`);
  
  fs.unlinkSync('temp-stress.js');
}

stressTest().catch(console.error);
```

## Phase 4: Accuracy Validation (Day 4)

### 4.1 Compare with Traditional Grading

```bash
node scripts/test-accuracy.js
```

Create `scripts/test-accuracy.js`:
```javascript
const { runEnhancedGrading } = require('../runner/enhanced-test-runner');
const { runTests } = require('../runner/test-runner-js');
const fs = require('fs');

async function accuracyTest() {
  console.log('Accuracy Comparison: Enhanced vs Traditional\n');
  
  const testPairs = [
    {
      name: 'Boundary Bug (>=  vs >)',
      reference: 'if (a >= b) return a; else return b;',
      submission: 'if (a > b) return a; else return b;',
      shouldFail: true
    },
    {
      name: 'Correct Implementation',
      reference: 'if (a >= b) return a; else return b;',
      submission: 'if (a >= b) return a; else return b;',
      shouldFail: false
    },
    {
      name: 'Logic Error',
      reference: 'if (a >= b && a >= c) return a;',
      submission: 'if (a > b && b < c) return a;',
      shouldFail: true
    }
  ];
  
  const results = [];
  
  for (const test of testPairs) {
    const refCode = `function test(a,b,c){${test.reference}}if(require.main===module){const args=process.argv.slice(2);console.log(test(parseInt(args[0]),parseInt(args[1]),parseInt(args[2] ||0)));}`;
    const subCode = `function test(a,b,c){${test.submission}}if(require.main===module){const args=process.argv.slice(2);console.log(test(parseInt(args[0]),parseInt(args[1]),parseInt(args[2]||0)));}`;
    
    fs.writeFileSync('temp-ref.js', refCode);
    fs.writeFileSync('temp-sub.js', subCode);
    
    // Enhanced grading
    const enhanced = await runEnhancedGrading({
      referenceFile: 'temp-ref.js',
      submissionFile: 'temp-sub.js',
      testCases: [{ a: 5, b: 3, c: 2 }],
      language: 'javascript',
      generateBoundary: true
    });
    
    const enhancedCorrect = (enhanced.testResults.passPercentage === 100) !== test.shouldFail;
    
    results.push({
      name: test.name,
      shouldFail: test.shouldFail,
      enhancedScore: enhanced.testResults.passPercentage,
      enhancedCorrect,
      counterexamples: enhanced.testResults.counterexamples.length
    });
  }
  
  fs.unlinkSync('temp-ref.js');
  fs.unlinkSync('temp-sub.js');
  
  console.log('Results:\n');
  results.forEach(r => {
    console.log(`${r.enhancedCorrect ? '✅' : '❌'} ${r.name}`);
    console.log(`   Score: ${r.enhancedScore}%`);
    console.log(`   Counterexamples: ${r.counterexamples}`);
    console.log(`   Expected: ${r.shouldFail ? 'FAIL' : 'PASS'}`);
    console.log();
  });
  
  const accuracy = (results.filter(r => r.enhancedCorrect).length / results.length) * 100;
  console.log(`Overall Accuracy: ${accuracy.toFixed(1)}%`);
}

accuracyTest().catch(console.error);
```

## Phase 5: User Acceptance Testing (Day 5)

### 5.1 Manual Testing Checklist

Create test assignments and manually verify:

```markdown
## Manual Test Checklist

### Test 1: Simple Function
- [ ] Create max(a, b) assignment
- [ ] Submit correct solution
- [ ] Verify 100% score
- [ ] Submit solution with > instead of >=
- [ ] Verify counterexample shows {a: X, b: X} case
- [ ] Check feedback mentions boundary condition

### Test 2: Loop Assignment
- [ ] Create factorial assignment
- [ ] Submit correct solution
- [ ] Verify code analysis detects loop usage
- [ ] Submit recursive solution
- [ ] Verify both marked correct

### Test 3: Complex Logic
- [ ] Create max3(a,b,c) assignment
- [ ] Submit various incorrect versions
- [ ] Verify specific counterexamples
- [ ] Check boundary tests generated
- [ ] Verify trace splitting handled correctly
```

### 5.2 Create Sample Assignment

```bash
node scripts/create-sample-assignment.js
```

Create test assignment for manual verification.

## Testing Checklist Summary

### ✅ Before Integration

- [ ] All unit tests pass
- [ ] Integration tests pass (>90%)
- [ ] Edge cases handled correctly
- [ ] Performance acceptable (<10s per submission)
- [ ] Stress test with 50+ test cases passes
- [ ] Accuracy >95% on validation set
- [ ] Counterexamples generated correctly
- [ ] Boundary tests created automatically
- [ ] False negative rate = 0%
- [ ] Manual testing completed

### ✅ Integration Readiness

- [ ] Documentation complete
- [ ] API compatible with existing system
- [ ] Error handling tested
- [ ] Logging implemented
- [ ] Rollback plan prepared

## Running All Tests

Create master test script:

```bash
# Run all tests
node scripts/run-all-tests.js
```

Create `scripts/run-all-tests.js`:
```javascript
const { execSync } = require('child_process');

const tests = [
  'test-enhanced-grading.js',
  'test-path-deviation.js',
  'test-runner-unit.js',
  'test-real-scenarios.js',
  'test-edge-cases.js',
  'test-performance.js',
  'test-stress.js',
  'test-accuracy.js'
];

console.log('Running Full Test Suite\n');
console.log('='.repeat(60));

let passed = 0;
let failed = 0;

for (const test of tests) {
  try {
    console.log(`\nRunning: ${test}`);
    execSync(`node scripts/${test}`, { stdio: 'inherit' });
    passed++;
    console.log(`✅ ${test} PASSED`);
  } catch (error) {
    failed++;
    console.log(`❌ ${test} FAILED`);
  }
}

console.log('\n' + '='.repeat(60));
console.log(`\nResults: ${passed} passed, ${failed} failed`);
console.log(failed === 0 ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED');
```

## Expected Results

### Success Criteria

- **Accuracy**: >95% correct verdicts
- **Performance**: <10 seconds per submission
- **Counterexamples**: Generated for all failures
- **Boundary Tests**: 10-50x increase in test coverage
- **False Negatives**: 0%

### Next Steps After Testing

1. Review all test results
2. Fix any issues found
3. Document edge cases
4. Create integration PR
5. Deploy to staging environment
6. Monitor production rollout

---

**Start with**: `node scripts/test-enhanced-grading.js`  
**Continue with**: Each phase in order  
**Complete when**: All checkboxes marked ✅
