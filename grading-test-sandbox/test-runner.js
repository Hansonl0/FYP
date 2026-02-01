/**
 * Unified Grading Test Runner
 * 
 * Runs all test cases found in test-cases/ directory
 * Each test case should have:
 * - test-config.json (rubric and expected grades)
 * - submissions/ folder with code files
 */

const fs = require('fs');
const path = require('path');
const { compileAndExecuteJava } = require('./runner/enhanced-java-runner');

const TEST_CASES_DIR = path.join(__dirname, 'test-cases');

/**
 * Analyze Java code for quality issues
 */
function analyzeCodeQuality(code, requirements) {
  const issues = [];
  const analysis = {
    hasNestedLoops: false,
    hasHardcodedOutput: false,
    usesStringConstants: false,
    hasAnyLoop: false,
    loopCount: 0,
    functionCount: 0,
    issues: []
  };
  
  // Detect loops
  const lines = code.split('\n');
  let loopDepth = 0;
  let maxLoopDepth = 0;
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    if (trimmed.match(/\b(for|while)\s*\(/)) {
      loopDepth++;
      maxLoopDepth = Math.max(maxLoopDepth, loopDepth);
      analysis.loopCount++;
    }
    
    if (trimmed === '}' && loopDepth > 0) {
      loopDepth--;
    }
  }
  
  analysis.hasNestedLoops = maxLoopDepth >= 2;
  analysis.hasAnyLoop = analysis.loopCount > 0;
  
  // Check for hardcoded output (if specified in requirements)
  if (requirements?.detectHardcoded) {
    const hardcodedPatterns = requirements.detectHardcoded;
    for (const pattern of hardcodedPatterns) {
      if (code.includes(pattern)) {
        analysis.hasHardcodedOutput = true;
        issues.push(`Uses hardcoded output: ${pattern}`);
        break;
      }
    }
  }
  
  // Check for string constants
  if (requirements?.detectStringConstants) {
    const stringPatterns = requirements.detectStringConstants;
    for (const pattern of stringPatterns) {
      if (code.includes(pattern) || code.match(new RegExp(pattern))) {
        analysis.usesStringConstants = true;
        issues.push(`Uses string constant instead of loops`);
        break;
      }
    }
  }
  
  // Check specific requirements
  if (!analysis.hasAnyLoop && requirements?.requireLoops) {
    issues.push('No loops detected - assignment requires loops');
  } else if (!analysis.hasNestedLoops && requirements?.requireNestedLoops) {
    issues.push('No nested loops detected - assignment requires nested loops');
  }
  
  analysis.issues = issues;
  return analysis;
}

/**
 * Calculate grade based on rubric
 */
function calculateGrade(outputMatches, outputScore, codeAnalysis, rubric) {
  let outputPoints = 0;
  let codeQualityPoints = 0;
  
  // Output correctness
  const outputWeight = rubric.outputCorrectness || 60;
  if (outputMatches) {
    outputPoints = outputWeight;
  } else {
    outputPoints = outputScore;
  }
  
  // Code quality
  const codeQuality = rubric.codeQuality || {};
  
  if (codeQuality.nestedLoops && codeAnalysis.hasNestedLoops) {
    codeQualityPoints += codeQuality.nestedLoops;
  }
  
  if (codeQuality.noHardcoding && !codeAnalysis.hasHardcodedOutput) {
    codeQualityPoints += codeQuality.noHardcoding;
  }
  
  if (codeQuality.noStringConstants && !codeAnalysis.usesStringConstants) {
    codeQualityPoints += codeQuality.noStringConstants;
  }
  
  const totalScore = outputPoints + codeQualityPoints;
  const grade = Math.round(totalScore);
  
  return {
    outputPoints,
    codeQualityPoints,
    totalScore,
    grade,
    maxPoints: outputWeight + Object.values(codeQuality).reduce((a, b) => a + b, 0)
  };
}

/**
 * Test a single submission
 */
async function testSubmission(submissionFile, expectedOutput, rubric, testCaseDir) {
  const code = fs.readFileSync(submissionFile, 'utf8');
  const fileName = path.basename(submissionFile);
  
  const result = {
    fileName,
    success: false,
    compilationSuccess: false,
    outputMatch: false,
    grade: 0,
    details: {}
  };
  
  try {
    // Compile and execute
    const execResult = compileAndExecuteJava(submissionFile, '', { verbose: false });
    
    if (!execResult.success) {
      result.compilationSuccess = false;
      result.details.error = execResult.error;
      return result;
    }
    
    result.compilationSuccess = true;
    
    // Normalize output
    const actualOutput = execResult.output.trim().replace(/\r\n/g, '\n');
    const expectedNormalized = expectedOutput.trim().replace(/\r\n/g, '\n');
    const outputMatches = actualOutput === expectedNormalized;
    result.outputMatch = outputMatches;
    result.details.actualOutput = actualOutput;
    
    // Calculate partial output score
    const expectedLines = expectedNormalized.split('\n');
    const actualLines = actualOutput.split('\n');
    const matchingLines = actualLines.filter((line, i) => 
      i < expectedLines.length && line === expectedLines[i]
    ).length;
    const outputWeight = rubric.outputCorrectness || 60;
    const outputScore = Math.round((matchingLines / expectedLines.length) * outputWeight);
    
    // Code analysis
    const codeAnalysis = analyzeCodeQuality(code, rubric.requirements);
    result.details.codeAnalysis = codeAnalysis;
    
    // Calculate grade
    const grading = calculateGrade(outputMatches, outputScore, codeAnalysis, rubric);
    result.grade = grading.grade;
    result.details.grading = grading;
    result.details.matchingLines = matchingLines;
    result.details.totalLines = expectedLines.length;
    result.success = true;
    
  } catch (error) {
    result.details.error = error.message;
  }
  
  return result;
}

/**
 * Run a single test case
 */
async function runTestCase(testCasePath) {
  const testCaseName = path.basename(testCasePath);
  const configPath = path.join(testCasePath, 'test-config.json');
  
  if (!fs.existsSync(configPath)) {
    console.log(`⚠️  Skipping ${testCaseName}: No test-config.json found`);
    return null;
  }
  
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const submissionsDir = path.join(testCasePath, 'submissions');
  
  if (!fs.existsSync(submissionsDir)) {
    console.log(`⚠️  Skipping ${testCaseName}: No submissions folder found`);
    return null;
  }
  
  console.log('\n' + '='.repeat(80));
  console.log(`TEST CASE: ${config.name || testCaseName}`);
  console.log('='.repeat(80));
  console.log(`Description: ${config.description || 'N/A'}`);
  console.log(`Language: ${config.language || 'Java'}`);
  console.log();
  console.log('Expected Output:');
  console.log(config.expectedOutput);
  console.log();
  console.log('Grading Rubric:');
  console.log(`  Output Correctness: ${config.rubric.outputCorrectness}%`);
  if (config.rubric.codeQuality) {
    console.log(`  Code Quality: ${Object.values(config.rubric.codeQuality).reduce((a, b) => a + b, 0)}%`);
    Object.entries(config.rubric.codeQuality).forEach(([key, value]) => {
      console.log(`    - ${key}: ${value}%`);
    });
  }
  console.log();
  
  // Get all submission files
  const files = fs.readdirSync(submissionsDir)
    .filter(f => f.endsWith('.java'))
    .map(f => path.join(submissionsDir, f));
  
  console.log(`Testing ${files.length} submissions...\n`);
  
  const results = [];
  
  for (const file of files) {
    const fileName = path.basename(file);
    const expectedGrade = config.expectedGrades?.[fileName];
    
    console.log(`📝 Testing: ${fileName}`);
    if (expectedGrade !== undefined) {
      console.log(`   Expected Grade: ~${expectedGrade}%`);
    }
    
    const result = await testSubmission(file, config.expectedOutput, config.rubric, testCasePath);
    results.push(result);
    
    if (!result.compilationSuccess) {
      console.log(`   ❌ COMPILATION FAILED`);
      console.log(`   Grade: 0%\n`);
      continue;
    }
    
    const details = result.details;
    console.log(`   ✅ Compilation: Success`);
    console.log(`   Output Match: ${result.outputMatch ? '✅ YES' : `❌ NO (${details.matchingLines}/${details.totalLines} lines)`}`);
    
    if (details.codeAnalysis) {
      const ca = details.codeAnalysis;
      console.log(`   Code Analysis:`);
      if (config.rubric.codeQuality?.nestedLoops) {
        console.log(`     ${ca.hasNestedLoops ? '✅' : '❌'} Nested loops`);
      }
      if (config.rubric.codeQuality?.noHardcoding) {
        console.log(`     ${ca.hasHardcodedOutput ? '❌' : '✅'} No hardcoding`);
      }
      if (config.rubric.codeQuality?.noStringConstants) {
        console.log(`     ${ca.usesStringConstants ? '❌' : '✅'} No string tricks`);
      }
      
      if (ca.issues.length > 0) {
        console.log(`   ⚠️  Issues:`);
        ca.issues.forEach(issue => console.log(`     - ${issue}`));
      }
    }
    
    console.log(`   🎓 Grade: ${result.grade}%`);
    
    if (expectedGrade !== undefined) {
      const diff = Math.abs(result.grade - expectedGrade);
      const match = diff <= 5;
      console.log(`   ${match ? '✅' : '⚠️'} ${match ? 'Matches' : 'Differs from'} expected (${expectedGrade}%)`);
    }
    
    console.log();
  }
  
  return {
    testCaseName,
    config,
    results
  };
}

/**
 * Main function - run all test cases
 */
async function main() {
  console.log('🚀 UNIFIED GRADING TEST RUNNER');
  console.log('='.repeat(80));
  
  if (!fs.existsSync(TEST_CASES_DIR)) {
    console.log(`❌ Error: Test cases directory not found: ${TEST_CASES_DIR}`);
    console.log(`Please create it and add test cases.`);
    return;
  }
  
  const testCases = fs.readdirSync(TEST_CASES_DIR)
    .filter(f => fs.statSync(path.join(TEST_CASES_DIR, f)).isDirectory());
  
  if (testCases.length === 0) {
    console.log(`⚠️  No test cases found in ${TEST_CASES_DIR}`);
    return;
  }
  
  console.log(`Found ${testCases.length} test case(s)\n`);
  
  const allResults = [];
  
  for (const testCase of testCases) {
    const testCasePath = path.join(TEST_CASES_DIR, testCase);
    const result = await runTestCase(testCasePath);
    if (result) {
      allResults.push(result);
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(80));
  console.log('📊 SUMMARY');
  console.log('='.repeat(80));
  
  for (const { testCaseName, results } of allResults) {
    console.log(`\n${testCaseName}:`);
    results.forEach(r => {
      const status = !r.compilationSuccess ? '❌' : r.outputMatch ? '✅' : '⚠️';
      console.log(`  ${status} ${r.fileName}: ${r.grade}%`);
    });
  }
  
  console.log('\n✅ Testing complete!');
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { runTestCase, testSubmission, analyzeCodeQuality, calculateGrade };
