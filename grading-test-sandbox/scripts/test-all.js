#!/usr/bin/env node

/**
 * Batch Test Script
 * Tests all submissions and generates a comparison report
 */

const fs = require('fs');
const path = require('path');
const { gradeSubmission } = require('./test-grading');

const REPOS_DIR = path.resolve(__dirname, '../test-repos');
const RUBRIC_PATH = path.resolve(__dirname, '../test-rubrics/loops-assignment.json');
const RESULTS_DIR = path.resolve(__dirname, '../results');

async function testAllSubmissions() {
  console.log('╔═══════════════════════════════════════════════════════════════════════════╗');
  console.log('║                      BATCH GRADING TEST SUITE                             ║');
  console.log('╚═══════════════════════════════════════════════════════════════════════════╝');
  console.log();
  
  // Ensure results directory exists
  if (!fs.existsSync(RESULTS_DIR)) {
    fs.mkdirSync(RESULTS_DIR, { recursive: true });
  }
  
  // Get all submission directories
  const submissions = fs.readdirSync(REPOS_DIR)
    .filter(name => fs.statSync(path.join(REPOS_DIR, name)).isDirectory())
    .sort();
  
  if (submissions.length === 0) {
    console.error('No submissions found in test-repos/');
    process.exit(1);
  }
  
  console.log(`Found ${submissions.length} submission(s) to test:`);
  submissions.forEach((sub, i) => {
    console.log(`  ${i + 1}. ${sub}`);
  });
  console.log();
  console.log('─'.repeat(80));
  console.log();
  
  // Test each submission
  const allResults = [];
  
  for (const submissionName of submissions) {
    const submissionPath = path.join(REPOS_DIR, submissionName, 'index.js');
    
    if (!fs.existsSync(submissionPath)) {
      console.error(`⚠️  Skipping ${submissionName}: index.js not found`);
      console.log();
      continue;
    }
    
    console.log(`\n${'═'.repeat(80)}`);
    console.log(`Testing: ${submissionName}`);
    console.log('═'.repeat(80));
    
    try {
      const result = await gradeSubmission(submissionPath, RUBRIC_PATH);
      
      if (result.success) {
        allResults.push({
          name: submissionName,
          ...result
        });
        
        // Save individual result
        const resultPath = path.join(RESULTS_DIR, `${submissionName}.json`);
        fs.writeFileSync(resultPath, JSON.stringify(result, null, 2));
        console.log(`\n💾 Saved to: ${resultPath}`);
      } else {
        console.error(`\n❌ Failed: ${result.error}`);
      }
    } catch (error) {
      console.error(`\n❌ Error: ${error.message}`);
    }
    
    console.log();
  }
  
  // Generate comparison report
  if (allResults.length > 0) {
    generateComparisonReport(allResults);
    
    // Save all results
    const allResultsPath = path.join(RESULTS_DIR, 'all-results.json');
    fs.writeFileSync(allResultsPath, JSON.stringify(allResults, null, 2));
    console.log(`\n💾 All results saved to: ${allResultsPath}`);
  }
}

function generateComparisonReport(results) {
  console.log('\n');
  console.log('╔═══════════════════════════════════════════════════════════════════════════╗');
  console.log('║                         COMPARISON REPORT                                 ║');
  console.log('╚═══════════════════════════════════════════════════════════════════════════╝');
  console.log();
  
  // Sort by score descending
  const sorted = [...results].sort((a, b) => b.finalPercentage - a.finalPercentage);
  
  console.log('┌────────────────────────────────┬───────┬────────────┬─────────────────────┐');
  console.log('│ Submission                     │ Grade │ Score      │ Rubrics             │');
  console.log('├────────────────────────────────┼───────┼────────────┼─────────────────────┤');
  
  for (const result of sorted) {
    const name = result.name.padEnd(30);
    const grade = result.letterGrade.padEnd(5);
    const score = `${result.finalScore}/${result.totalPoints}`.padEnd(10);
    const rubrics = `${result.summary.passedRubrics}/${result.summary.totalRubrics} passed`.padEnd(19);
    
    console.log(`│ ${name} │ ${grade} │ ${score} │ ${rubrics} │`);
  }
  
  console.log('└────────────────────────────────┴───────┴────────────┴─────────────────────┘');
  console.log();
  
  // Detailed breakdown
  console.log('DETAILED BREAKDOWN:');
  console.log();
  
  for (const result of sorted) {
    console.log(`📝 ${result.name}`);
    console.log(`   Overall: ${result.finalPercentage}% (${result.letterGrade})`);
    console.log(`   Rubric Results:`);
    
    for (const rubric of result.breakdown) {
      const icon = rubric.passed ? '✅' : '❌';
      console.log(`     ${icon} ${rubric.rubricName}: ${rubric.percentage}% (weight: ${rubric.weight}%)`);
    }
    
    console.log();
  }
  
  // Statistics
  const avgScore = results.reduce((sum, r) => sum + r.finalPercentage, 0) / results.length;
  const maxScore = Math.max(...results.map(r => r.finalPercentage));
  const minScore = Math.min(...results.map(r => r.finalPercentage));
  
  console.log('STATISTICS:');
  console.log(`   Total Submissions: ${results.length}`);
  console.log(`   Average Score: ${avgScore.toFixed(2)}%`);
  console.log(`   Highest Score: ${maxScore}%`);
  console.log(`   Lowest Score: ${minScore}%`);
  console.log(`   Perfect Scores: ${results.filter(r => r.finalPercentage === 100).length}`);
  console.log();
}

// Run tests
if (require.main === module) {
  testAllSubmissions()
    .then(() => {
      console.log('✅ Batch testing complete!');
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Batch testing failed:', error);
      process.exit(1);
    });
}

module.exports = { testAllSubmissions };
