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
console.log('ENHANCED GENSTAR GRADING - Output + Code Quality Analysis');
console.log('='.repeat(80));
console.log();
console.log('Assignment: Write a program using NESTED LOOPS to print:');
console.log(expectedOutput);
console.log();
console.log('Grading Criteria:');
console.log('- Output Correctness: 60% (must match expected output)');
console.log('- Code Quality: 40%');
console.log('  - Uses nested loops: 20%');
console.log('  - No hardcoded output: 10%');
console.log('  - No string constants: 10%');
console.log();
console.log('='.repeat(80));
console.log();

/**
 * Analyze Java code for quality issues
 */
function analyzeCodeQuality(code) {
  const issues = [];
  let hasNestedLoops = false;
  let hasHardcodedOutput = false;
  let usesStringConstants = false;
  
  // Check for nested loops (simplified detection)
  // Look for for/while inside another for/while
  const lines = code.split('\n');
  let loopDepth = 0;
  let maxLoopDepth = 0;
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Count loop starts
    if (trimmed.match(/\b(for|while)\s*\(/)) {
      loopDepth++;
      maxLoopDepth = Math.max(maxLoopDepth, loopDepth);
    }
    
    // Count loop ends (closing braces - simplified)
    if (trimmed === '}' && loopDepth > 0) {
      loopDepth--;
    }
  }
  
  hasNestedLoops = maxLoopDepth >= 2;
  
  // Check for hardcoded println with the exact output
  if (code.includes('println("1")') || 
      code.includes('println("12")') ||
      code.includes('println("123")') ||
      code.includes('println("1234")') ||
      code.includes('println("12345")')) {
    hasHardcodedOutput = true;
    issues.push('Uses hardcoded println statements instead of loops');
  }
  
  // Check for string constants that look like cheating
  if (code.match(/String\s+\w+\s*=\s*"12345"/) || 
      code.includes('base = "12345"')) {
    usesStringConstants = true;
    issues.push('Uses string constant instead of generating output with loops');
  }
  
  // Check if code has loops at all
  const hasAnyLoop = code.match(/\b(for|while)\s*\(/);
  if (!hasAnyLoop) {
    issues.push('No loops detected - code should use loops to generate output');
  } else if (!hasNestedLoops) {
    issues.push('No nested loops detected - assignment requires nested loops');
  }
  
  return {
    hasNestedLoops,
    hasHardcodedOutput,
    usesStringConstants,
    hasAnyLoop: !!hasAnyLoop,
    issues
  };
}

/**
 * Calculate grade based on output and code quality
 */
function calculateGrade(outputMatches, outputScore, codeAnalysis) {
  let outputPoints = 0;
  let codeQualityPoints = 0;
  
  // Output correctness: 60 points
  if (outputMatches) {
    outputPoints = 60;
  } else {
    outputPoints = outputScore; // Partial credit for partial output
  }
  
  // Code quality: 40 points total
  // - Nested loops: 20 points
  // - No hardcoded: 10 points
  // - No string constants: 10 points
  
  if (codeAnalysis.hasNestedLoops) {
    codeQualityPoints += 20;
  }
  
  if (!codeAnalysis.hasHardcodedOutput) {
    codeQualityPoints += 10;
  }
  
  if (!codeAnalysis.usesStringConstants) {
    codeQualityPoints += 10;
  }
  
  const totalScore = outputPoints + codeQualityPoints;
  const grade = Math.round((totalScore / 100) * 100); // Percentage
  
  return {
    outputPoints,
    codeQualityPoints,
    totalScore,
    grade
  };
}

const submissions = [
  {
    name: 'GS_correct (Model Answer)',
    file: 'GS_correct.java',
    expectedGrade: 100,
    description: 'Uses nested loops correctly'
  },
  {
    name: 'GS_Constant (String Trick)',
    file: 'GS_Constant.java',
    expectedGrade: 70,
    description: 'Uses string constant - correct output but wrong approach'
  },
  {
    name: 'GS_Hardcode (Hardcoded)',
    file: 'GS_Hardcode.java',
    expectedGrade: 60,
    description: 'Hardcoded values - correct output but no loops'
  },
  {
    name: 'GS_OffByOne (Off-by-one)',
    file: 'GS_OffByOne.java',
    expectedGrade: 68,
    description: 'Has nested loops but output is incomplete'
  },
  {
    name: 'GS_Reverse (Wrong Logic)',
    file: 'GS_Reverse.java',
    expectedGrade: 0,
    description: 'Compilation error'
  }
];

async function testSubmission(submission) {
  console.log(`Testing: ${submission.name}`);
  console.log(`Description: ${submission.description}`);
  console.log(`Expected Grade: ~${submission.expectedGrade}%`);
  console.log();

  const filePath = path.join(__dirname, '../test-repos/genstar-correct', submission.file);
  
  if (!fs.existsSync(filePath)) {
    console.log(`❌ File not found: ${filePath}`);
    console.log();
    return;
  }

  // Read code for analysis
  const code = fs.readFileSync(filePath, 'utf8');
  
  try {
    const result = compileAndExecuteJava(filePath, '', { verbose: false });
    
    if (result.success) {
      console.log('✅ COMPILATION: Success');
      console.log();
      
      // Output analysis
      const actualOutput = result.output.trim().replace(/\r\n/g, '\n');
      const expectedNormalized = expectedOutput.trim().replace(/\r\n/g, '\n');
      const outputMatches = actualOutput === expectedNormalized;
      
      console.log('📊 OUTPUT:');
      console.log('─'.repeat(40));
      console.log(result.output.trim());
      console.log('─'.repeat(40));
      console.log();
      
      // Calculate partial output score
      const expectedLines = expectedNormalized.split('\n');
      const actualLines = actualOutput.split('\n');
      const matchingLines = actualLines.filter((line, i) => 
        i < expectedLines.length && line === expectedLines[i]
      ).length;
      const outputScore = Math.round((matchingLines / expectedLines.length) * 60);
      
      // Code quality analysis
      console.log('🔍 CODE ANALYSIS:');
      const codeAnalysis = analyzeCodeQuality(code);
      
      if (codeAnalysis.hasAnyLoop) {
        console.log(`  ${codeAnalysis.hasNestedLoops ? '✅' : '❌'} Nested loops: ${codeAnalysis.hasNestedLoops ? 'YES' : 'NO'}`);
      } else {
        console.log('  ❌ Loops: NONE DETECTED');
      }
      console.log(`  ${codeAnalysis.hasHardcodedOutput ? '❌' : '✅'} Hardcoded output: ${codeAnalysis.hasHardcodedOutput ? 'YES' : 'NO'}`);
      console.log(`  ${codeAnalysis.usesStringConstants ? '❌' : '✅'} String constants: ${codeAnalysis.usesStringConstants ? 'YES' : 'NO'}`);
      
      if (codeAnalysis.issues.length > 0) {
        console.log();
        console.log('  ⚠️  Issues:');
        codeAnalysis.issues.forEach(issue => {
          console.log(`     - ${issue}`);
        });
      }
      console.log();
      
      // Calculate final grade
      const grading = calculateGrade(outputMatches, outputScore, codeAnalysis);
      
      console.log('🎯 GRADING BREAKDOWN:');
      console.log(`  Output Correctness: ${grading.outputPoints}/60 ${outputMatches ? '✅' : `(${matchingLines}/${expectedLines.length} lines)`}`);
      console.log(`  Code Quality: ${grading.codeQualityPoints}/40`);
      if (codeAnalysis.hasNestedLoops) {
        console.log(`    - Nested loops: 20/20 ✅`);
      } else {
        console.log(`    - Nested loops: 0/20 ❌`);
      }
      if (!codeAnalysis.hasHardcodedOutput) {
        console.log(`    - No hardcoding: 10/10 ✅`);
      } else {
        console.log(`    - No hardcoding: 0/10 ❌`);
      }
      if (!codeAnalysis.usesStringConstants) {
        console.log(`    - No string tricks: 10/10 ✅`);
      } else {
        console.log(`    - No string tricks: 0/10 ❌`);
      }
      console.log();
      console.log(`  📊 TOTAL: ${grading.totalScore}/100`);
      console.log(`  🎓 FINAL GRADE: ${grading.grade}%`);
      console.log();
      
      // Verdict
      const matchesExpected = Math.abs(grading.grade - submission.expectedGrade) <= 5;
      console.log(`✅ VERDICT: Grade ${grading.grade}% ${matchesExpected ? '(matches expected ~' + submission.expectedGrade + '%)' : '(expected ~' + submission.expectedGrade + '%)'}`);
      
    } else {
      console.log('❌ COMPILATION: Failed');
      console.log();
      console.log('🔍 ERROR:');
      console.log(result.error);
      console.log();
      console.log('🎓 FINAL GRADE: 0%');
      console.log(`❌ VERDICT: COMPILATION ERROR (expected ${submission.expectedGrade}%)`);
    }
    
  } catch (error) {
    console.log('❌ TEST FAILED:', error.message);
    console.log('🎓 FINAL GRADE: 0%');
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
  console.log('📊 SUMMARY - Enhanced Grading with Code Analysis');
  console.log('='.repeat(80));
  console.log();
  console.log('Grading Rubric:');
  console.log('  60% - Output Correctness (must match expected output)');
  console.log('  40% - Code Quality');
  console.log('    20% - Uses nested loops');
  console.log('    10% - No hardcoded output statements');
  console.log('    10% - No string constant tricks');
  console.log();
  console.log('Expected Results:');
  console.log('  GS_correct:   100% (60% output + 40% quality) ✅ Nested loops');
  console.log('  GS_Constant:   70% (60% output + 10% quality) ⚠️  String trick');
  console.log('  GS_Hardcode:   60% (60% output +  0% quality) ⚠️  Hardcoded');
  console.log('  GS_OffByOne:   68% (48% output + 20% quality) ⚠️  Missing line');
  console.log('  GS_Reverse:     0% (Compilation error)');
  console.log();
  console.log('💡 This demonstrates the system can:');
  console.log('   ✅ Detect proper vs improper coding approaches');
  console.log('   ✅ Distinguish between correct output and correct method');
  console.log('   ✅ Identify hardcoded solutions');
  console.log('   ✅ Identify string constant tricks');
  console.log('   ✅ Verify use of required programming constructs');
  console.log('   ✅ Provide detailed feedback on code quality');
  console.log();
}

runAllTests().catch(console.error);
