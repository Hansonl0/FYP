#!/usr/bin/env node

/**
 * Test Grading Script
 * Main script to test the complete grading workflow
 */

const fs = require('fs');
const path = require('path');
const { analyzeCode } = require('../analyzer/javascript-analyzer');
const { runTestsFromRubric } = require('../runner/test-runner-js');
const { processAllRubrics } = require('../grading-engine/rubric-processor');
const { calculateWeightedScore, getLetterGrade } = require('../grading-engine/score-calculator');

/**
 * Run complete grading for a submission
 * @param {string} submissionPath - Path to submission file
 * @param {string} rubricPath - Path to rubric JSON
 * @returns {Promise<object>} Complete grading results
 */
async function gradeSubmission(submissionPath, rubricPath) {
  console.log('='.repeat(80));
  console.log('GRADING ENGINE TEST');
  console.log('='.repeat(80));
  console.log();
  
  const startTime = Date.now();
  
  // Step 1: Run code analysis
  console.log('📊 Step 1: Analyzing code...');
  const analysisResults = analyzeCode(submissionPath);
  
  if (!analysisResults.success) {
    console.error('❌ Code analysis failed:', analysisResults.error);
    return { success: false, error: analysisResults.error };
  }
  
  console.log('✅ Code analysis complete');
  console.log('   - Lines of code:', analysisResults.metrics.loc);
  console.log('   - Functions:', analysisResults.metrics.numFunctions);
  console.log('   - Loops:', analysisResults.metrics.numLoops);
  console.log('   - Complexity:', analysisResults.metrics.complexity);
  console.log();
  
  // Step 2: Run test cases
  console.log('🧪 Step 2: Running test cases...');
  const testResults = await runTestsFromRubric(submissionPath, rubricPath);
  
  if (!testResults.success) {
    console.error('❌ Test execution failed:', testResults.error);
    // Continue with analysis results only
  } else {
    console.log('✅ Tests complete');
    console.log(`   - Passed: ${testResults.passedTests}/${testResults.totalTests}`);
    console.log(`   - Pass rate: ${testResults.passPercentage}%`);
    console.log();
  }
  
  // Step 3: Process rubrics
  console.log('📋 Step 3: Processing rubrics...');
  const rubricResults = processAllRubrics(rubricPath, testResults, analysisResults);
  
  if (!rubricResults.success) {
    console.error('❌ Rubric processing failed:', rubricResults.error);
    return { success: false, error: rubricResults.error };
  }
  
  console.log('✅ Rubrics processed');
  console.log();
  
  // Step 4: Calculate final score
  console.log('🎯 Step 4: Calculating final score...');
  const rubricConfig = JSON.parse(fs.readFileSync(rubricPath, 'utf8'));
  const scoreResults = calculateWeightedScore(rubricResults.rubricResults, rubricConfig);
  
  const letterGrade = getLetterGrade(scoreResults.finalPercentage);
  const executionTime = Date.now() - startTime;
  
  console.log('✅ Score calculated');
  console.log();
  
  // Print results
  printResults(rubricConfig, scoreResults, letterGrade, executionTime);
  
  // Return complete results
  return {
    success: true,
    submission: submissionPath,
    rubric: rubricPath,
    executionTime,
    analysisResults,
    testResults,
    rubricResults: rubricResults.rubricResults,
    finalScore: scoreResults.finalScore,
    totalPoints: scoreResults.totalPoints,
    finalPercentage: scoreResults.finalPercentage,
    letterGrade,
    breakdown: scoreResults.breakdown,
    summary: scoreResults.summary
  };
}

/**
 * Print formatted results
 */
function printResults(rubricConfig, scoreResults, letterGrade, executionTime) {
  console.log('='.repeat(80));
  console.log('GRADING RESULTS');
  console.log('='.repeat(80));
  console.log();
  
  console.log(`📝 Assignment: ${rubricConfig.assignmentName}`);
  console.log(`⏱️  Execution Time: ${executionTime}ms`);
  console.log();
  
  console.log('─'.repeat(80));
  console.log('RUBRIC BREAKDOWN');
  console.log('─'.repeat(80));
  
  for (const item of scoreResults.breakdown) {
    const icon = item.passed ? '✅' : '❌';
    console.log();
    console.log(`${icon} ${item.rubricName} (${item.type})`);
    console.log(`   Score: ${item.score}/${item.maxScore} (${item.percentage}%)`);
    console.log(`   Weight: ${item.weight}%`);
    console.log(`   Weighted Contribution: ${item.weightedContribution}%`);
    console.log(`   Feedback: ${item.feedback}`);
  }
  
  console.log();
  console.log('─'.repeat(80));
  console.log('FINAL SCORE');
  console.log('─'.repeat(80));
  console.log();
  console.log(`🎓 Grade: ${letterGrade}`);
  console.log(`📊 Score: ${scoreResults.finalScore}/${scoreResults.totalPoints}`);
  console.log(`📈 Percentage: ${scoreResults.finalPercentage}%`);
  console.log();
  console.log(`Summary:`);
  console.log(`   - Rubrics Passed: ${scoreResults.summary.passedRubrics}/${scoreResults.summary.totalRubrics}`);
  console.log(`   - Total Weight: ${scoreResults.summary.totalWeight}%`);
  console.log(`   - Weighted Score: ${scoreResults.summary.totalWeightedScore}%`);
  console.log();
  console.log('='.repeat(80));
}

/**
 * Save results to JSON file
 */
function saveResults(results, outputPath) {
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\n💾 Results saved to: ${outputPath}`);
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.error('Usage: node test-grading.js <submission.js> <rubric.json> [output.json]');
    console.error('');
    console.error('Example:');
    console.error('  node scripts/test-grading.js test-repos/submission-1-perfect/index.js test-rubrics/loops-assignment.json');
    process.exit(1);
  }
  
  const submissionPath = path.resolve(args[0]);
  const rubricPath = path.resolve(args[1]);
  const outputPath = args[2] ? path.resolve(args[2]) : null;
  
  // Validate files exist
  if (!fs.existsSync(submissionPath)) {
    console.error(`Error: Submission file not found: ${submissionPath}`);
    process.exit(1);
  }
  
  if (!fs.existsSync(rubricPath)) {
    console.error(`Error: Rubric file not found: ${rubricPath}`);
    process.exit(1);
  }
  
  // Run grading
  gradeSubmission(submissionPath, rubricPath)
    .then(results => {
      if (results.success) {
        if (outputPath) {
          saveResults(results, outputPath);
        }
        process.exit(0);
      } else {
        console.error('\n❌ Grading failed:', results.error);
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('\n❌ Unexpected error:', error);
      process.exit(1);
    });
}

module.exports = { gradeSubmission };
