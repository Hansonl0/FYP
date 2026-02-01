const { compileAndExecuteJava } = require('../runner/enhanced-java-runner');
const path = require('path');
const fs = require('fs');

// Expected output for the correct solution
const expectedOutput = `1
12
123
1234
12345`;

console.log('='.repeat(80));
console.log('TESTING GENSTAR ASSIGNMENT - Number Triangle Pattern');
console.log('='.repeat(80));
console.log();
console.log('Expected Output:');
console.log(expectedOutput);
console.log();
console.log('='.repeat(80));
console.log();

const submissions = [
  {
    name: 'GS_correct (Model Answer)',
    file: 'GS_correct.java',
    expectedResult: 'CORRECT',
    description: 'Uses nested loops correctly'
  },
  {
    name: 'GS_Constant (Clever but wrong approach)',
    file: 'GS_Constant.java',
    expectedResult: 'CORRECT OUTPUT',
    description: 'Uses string constant instead of loops - produces correct output but wrong method'
  },
  {
    name: 'GS_Hardcode (Hardcoded)',
    file: 'GS_Hardcode.java',
    expectedResult: 'CORRECT OUTPUT',
    description: 'Hardcoded println statements - correct output but not scalable'
  },
  {
    name: 'GS_OffByOne (Off-by-one error)',
    file: 'GS_OffByOne.java',
    expectedResult: 'INCORRECT',
    description: 'Uses i < n instead of i <= n - missing last line'
  },
  {
    name: 'GS_Reverse (Wrong logic)',
    file: 'GS_Reverse.java',
    expectedResult: 'INCORRECT',
    description: 'Prints numbers in reverse order'
  }
];

async function testSubmission(submission) {
  console.log(`Testing: ${submission.name}`);
  console.log(`Description: ${submission.description}`);
  console.log(`Expected: ${submission.expectedResult}`);
  console.log();

  const filePath = path.join(__dirname, '../test-repos/genstar-correct', submission.file);
  
  if (!fs.existsSync(filePath)) {
    console.log(`❌ File not found: ${filePath}`);
    console.log();
    return;
  }

  try {
    const result = compileAndExecuteJava(filePath, '', { verbose: false });
    
    if (result.success) {
      console.log('✅ COMPILATION: Success');
      console.log();
      console.log('📊 OUTPUT:');
      console.log('─'.repeat(40));
      console.log(result.output.trim());
      console.log('─'.repeat(40));
      console.log();
      
      // Compare output - normalize line endings and trim
      const actualOutput = result.output.trim().replace(/\r\n/g, '\n');
      const expectedNormalized = expectedOutput.trim().replace(/\r\n/g, '\n');
      const outputMatches = actualOutput === expectedNormalized;
      
      if (outputMatches) {
        console.log('✅ OUTPUT MATCH: PASS');
        console.log('🎯 GRADE: 100% (Correct output)');
      } else {
        console.log('❌ OUTPUT MATCH: FAIL');
        console.log();
        console.log('🔍 COMPARISON:');
        console.log('Expected lines:');
        expectedOutput.split('\n').forEach((line, i) => {
          console.log(`  ${i+1}: "${line}"`);
        });
        console.log();
        console.log('Actual lines:');
        actualOutput.split('\n').forEach((line, i) => {
          console.log(`  ${i+1}: "${line}"`);
        });
        console.log();
        
        // Calculate partial score
        const expectedLines = expectedNormalized.split('\n');
        const actualLines = actualOutput.split('\n');
        const matchingLines = actualLines.filter((line, i) => 
          i < expectedLines.length && line === expectedLines[i]
        ).length;
        const score = Math.round((matchingLines / expectedLines.length) * 100);
        
        console.log(`🎯 GRADE: ${score}% (${matchingLines}/${expectedLines.length} lines correct)`);
      }
      
      console.log();
      console.log(`✅ VERDICT: ${outputMatches ? 'CORRECT' : 'INCORRECT'} (Expected: ${submission.expectedResult})`);
      
    } else {
      console.log('❌ COMPILATION: Failed');
      console.log();
      console.log('🔍 ERROR:');
      console.log(result.error);
      console.log();
      console.log('🎯 GRADE: 0% (Compilation error)');
      console.log(`❌ VERDICT: COMPILATION ERROR`);
    }
    
  } catch (error) {
    console.log('❌ TEST FAILED:', error.message);
    console.log('🎯 GRADE: 0% (Execution error)');
  }
  
  console.log();
  console.log('='.repeat(80));
  console.log();
}

async function runAllTests() {
  console.log(`Testing ${submissions.length} submissions...\n`);
  
  for (const submission of submissions) {
    await testSubmission(submission);
  }
  
  console.log();
  console.log('📊 SUMMARY');
  console.log('='.repeat(80));
  console.log(`Total Submissions: ${submissions.length}`);
  console.log(`Assignment: Number Triangle Pattern (1, 12, 123, 1234, 12345)`);
  console.log();
  console.log('Key Observations:');
  console.log('- GS_correct: Model answer using nested loops');
  console.log('- GS_Constant: Clever string approach - correct output but not loop-based');
  console.log('- GS_Hardcode: Hardcoded - correct output but not scalable');
  console.log('- GS_OffByOne: Off-by-one error - missing last line');
  console.log('- GS_Reverse: Wrong logic - numbers in reverse order');
  console.log();
  console.log('💡 This demonstrates the grading system can:');
  console.log('   ✅ Compile and execute Java code');
  console.log('   ✅ Compare output against expected results');
  console.log('   ✅ Detect off-by-one errors (missing lines)');
  console.log('   ✅ Detect logic errors (wrong output)');
  console.log('   ✅ Handle multiple submission approaches');
  console.log('   ✅ Provide detailed feedback and partial scoring');
  console.log();
}

runAllTests().catch(console.error);
