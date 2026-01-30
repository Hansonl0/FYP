#!/usr/bin/env node

/**
 * Multi-Language Test Grading Script
 * Supports JavaScript, Python, and Java
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { analyzeCode: analyzeJavaScript } = require('../analyzer/javascript-analyzer');
const { analyzeCode: analyzeJava } = require('../analyzer/java-analyzer');
const { runTestsFromRubric: runJSTests } = require('../runner/test-runner-js');
const { runTestsFromRubric: runJavaTests } = require('../runner/test-runner-java');
const { processAllRubrics } = require('../grading-engine/rubric-processor');
const { calculateWeightedScore, getLetterGrade } = require('../grading-engine/score-calculator');

/**
 * Detect language from file extension
 */
function detectLanguage(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  
  switch (ext) {
    case '.js':
      return 'javascript';
    case '.py':
      return 'python';
    case '.java':
      return 'java';
    default:
      return null;
  }
}

/**
 * Run Python analyzer
 */
async function analyzePython(filePath) {
  return new Promise((resolve) => {
    const process = spawn('python', [
      path.resolve(__dirname, '../analyzer/python-analyzer.py'),
      filePath
    ]);
    
    let stdout = '';
    let stderr = '';
    
    process.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    process.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    process.on('close', (exitCode) => {
      if (exitCode === 0) {
        try {
          resolve(JSON.parse(stdout));
        } catch (e) {
          resolve({ success: false, error: 'Failed to parse analyzer output' });
        }
      } else {
        resolve({ success: false, error: stderr || 'Python analyzer failed' });
      }
    });
    
    process.on('error', (error) => {
      resolve({ success: false, error: error.message });
    });
  });
}

/**
 * Run Python tests
 */
async function runPythonTests(submissionPath, rubricPath) {
  return new Promise((resolve) => {
    const process = spawn('python', [
      path.resolve(__dirname, '../runner/test-runner-py.py'),
      submissionPath,
      rubricPath
    ]);
    
    let stdout = '';
    let stderr = '';
    
    process.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    process.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    process.on('close', (exitCode) => {
      if (exitCode === 0) {
        try {
          resolve(JSON.parse(stdout));
        } catch (e) {
          resolve({ success: false, error: 'Failed to parse test output' });
        }
      } else {
        resolve({ success: false, error: stderr || 'Test runner failed' });
      }
    });
    
    process.on('error', (error) => {
      resolve({ success: false, error: error.message });
    });
  });
}

/**
 * Analyze code based on language
 */
async function analyzeCode(filePath, language) {
  switch (language) {
    case 'javascript':
      return analyzeJavaScript(filePath);
    case 'python':
      return await analyzePython(filePath);
    case 'java':
      return analyzeJava(filePath);
    default:
      return { success: false, error: `Unsupported language: ${language}` };
  }
}

/**
 * Run tests based on language
 */
async function runTests(submissionPath, rubricPath, language) {
  switch (language) {
    case 'javascript':
      return await runJSTests(submissionPath, rubricPath);
    case 'python':
      return await runPythonTests(submissionPath, rubricPath);
    case 'java':
      return await runJavaTests(submissionPath, rubricPath);
    default:
      return { success: false, error: `Unsupported language: ${language}` };
  }
}

/**
 * Run complete grading for a submission
 */
async function gradeSubmission(submissionPath, rubricPath) {
  console.log('='.repeat(80));
  console.log('MULTI-LANGUAGE GRADING ENGINE TEST');
  console.log('='.repeat(80));
  console.log();
  
  const startTime = Date.now();
  
  // Detect language
  const language = detectLanguage(submissionPath);
  
  if (!language) {
    console.error('❌ Could not detect language from file extension');
    return { success: false, error: 'Unsupported file type' };
  }
  
  console.log(`📝 Language: ${language.toUpperCase()}`);
  console.log(`📄 File: ${path.basename(submissionPath)}`);
  console.log();
  
  // Step 1: Run code analysis
  console.log('📊 Step 1: Analyzing code...');
  const analysisResults = await analyzeCode(submissionPath, language);
  
  if (!analysisResults.success) {
    console.error('❌ Code analysis failed:', analysisResults.error);
    return { success: false, error: analysisResults.error };
  }
  
  console.log('✅ Code analysis complete');
  console.log('   - Lines of code:', analysisResults.metrics.loc);
  console.log('   - Functions/Methods:', analysisResults.metrics.numFunctions || 'N/A');
  console.log('   - Loops:', analysisResults.metrics.numLoops);
  console.log('   - Complexity:', analysisResults.metrics.complexity);
  console.log();
  
  // Step 2: Run test cases
  console.log('🧪 Step 2: Running test cases...');
  const testResults = await runTests(submissionPath, rubricPath, language);
  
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
  printResults(rubricConfig, scoreResults, letterGrade, executionTime, language);
  
  // Return complete results
  return {
    success: true,
    language,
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
function printResults(rubricConfig, scoreResults, letterGrade, executionTime, language) {
  console.log('='.repeat(80));
  console.log('GRADING RESULTS');
  console.log('='.repeat(80));
  console.log();
  
  console.log(`📝 Assignment: ${rubricConfig.assignmentName}`);
  console.log(`🔤 Language: ${language.toUpperCase()}`);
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

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.error('Usage: node test-grading-multi.js <submission> <rubric.json>');
    console.error('');
    console.error('Supported file types: .js, .py, .java');
    console.error('');
    console.error('Examples:');
    console.error('  node scripts/test-grading-multi.js test-repos/python-submission/main.py test-rubrics/loops-assignment.json');
    console.error('  node scripts/test-grading-multi.js test-repos/java-submission/Main.java test-rubrics/loops-assignment.json');
    process.exit(1);
  }
  
  const submissionPath = path.resolve(args[0]);
  const rubricPath = path.resolve(args[1]);
  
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

module.exports = { gradeSubmission, detectLanguage };
