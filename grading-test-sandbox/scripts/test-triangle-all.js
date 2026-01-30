#!/usr/bin/env node

/**
 * Triangle Assignment Batch Test
 * Tests all triangle submissions
 */

const fs = require('fs');
const path = require('path');
const { gradeSubmission } = require('./test-grading');

const RUBRIC_PATH = path.resolve(__dirname, '../test-rubrics/triangle-assignment.json');
const RESULTS_DIR = path.resolve(__dirname, '../results');

const submissions = [
  {
    name: 'triangle-perfect',
    path: path.resolve(__dirname, '../test-repos/triangle-perfect/index.js')
  },
  {
    name: 'triangle-partial',
    path: path.resolve(__dirname, '../test-repos/triangle-partial/index.js')
  },
  {
    name: 'triangle-failing',
    path: path.resolve(__dirname, '../test-repos/triangle-failing/index.js')
  }
];

async function testAll() {
  console.log('╔═══════════════════════════════════════════════════════════════════════════╗');
  console.log('║              TRIANGLE PATTERN ASSIGNMENT - BATCH TEST                     ║');
  console.log('╚═══════════════════════════════════════════════════════════════════════════╝');
  console.log();
  console.log(`Testing ${submissions.length} submissions...`);
  console.log();

  // Ensure results directory exists
  if (!fs.existsSync(RESULTS_DIR)) {
    fs.mkdirSync(RESULTS_DIR, { recursive: true });
  }

  const allResults = [];

  for (const submission of submissions) {
    console.log('═'.repeat(80));
    console.log(`Testing: ${submission.name}`);
    console.log('═'.repeat(80));
    console.log();

    if (!fs.existsSync(submission.path)) {
      console.error(`❌ File not found: ${submission.path}`);
      console.log();
      continue;
    }

    try {
      const result = await gradeSubmission(submission.path, RUBRIC_PATH);
      
      if (result.success) {
        allResults.push({
          name: submission.name,
          ...result
        });

        // Save individual result
        const resultPath = path.join(RESULTS_DIR, `${submission.name}.json`);
        fs.writeFileSync(resultPath, JSON.stringify(result, null, 2));
        console.log(`\n💾 Saved to: ${resultPath}`);
      } else {
        console.error(`\n❌ Failed: ${result.error}`);
      }
    } catch (error) {
      console.error(`\n❌ Error: ${error.message}`);
    }

    console.log('\n');
  }

  // Generate comparison report
  if (allResults.length > 0) {
    generateReport(allResults);

    // Save all results
    const allResultsPath = path.join(RESULTS_DIR, 'all-results.json');
    fs.writeFileSync(allResultsPath, JSON.stringify(allResults, null, 2));
    console.log(`\n💾 All results saved to: ${allResultsPath}`);
  }

  console.log('\n✅ Batch testing complete!');
  console.log('\n📊 Open dashboard/index.html in your browser to view visual results!');
}

function generateReport(results) {
  console.log('\n');
  console.log('╔═══════════════════════════════════════════════════════════════════════════╗');
  console.log('║                         TRIANGLE ASSIGNMENT REPORT                         ║');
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
      console.log(`        ${rubric.feedback}`);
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
testAll().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
