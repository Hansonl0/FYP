/**
 * Rubric Processor
 * Evaluates rubrics against test results and code metrics
 */

const fs = require('fs');

/**
 * Process OUTPUT_MATCH rubric
 * @param {object} rubric - Rubric definition
 * @param {object} testResults - Test execution results
 * @returns {object} Rubric score and feedback
 */
function processOutputMatchRubric(rubric, testResults) {
  if (!testResults.success) {
    return {
      rubricName: rubric.name,
      type: 'OUTPUT_MATCH',
      score: 0,
      maxScore: rubric.maxScore,
      percentage: 0,
      passed: false,
      feedback: `Test execution failed: ${testResults.error}`,
      details: null
    };
  }
  
  const percentage = testResults.passPercentage;
  const score = Math.round((percentage / 100) * rubric.maxScore);
  
  return {
    rubricName: rubric.name,
    type: 'OUTPUT_MATCH',
    score,
    maxScore: rubric.maxScore,
    percentage,
    passed: percentage === 100,
    feedback: `Passed ${testResults.passedTests}/${testResults.totalTests} test cases`,
    details: {
      totalTests: testResults.totalTests,
      passedTests: testResults.passedTests,
      failedTests: testResults.failedTests,
      testResults: testResults.results
    }
  };
}

/**
 * Process CODE_ANALYSIS rubric
 * @param {object} rubric - Rubric definition
 * @param {object} analysisResults - Code analysis results
 * @returns {object} Rubric score and feedback
 */
function processCodeAnalysisRubric(rubric, analysisResults) {
  if (!analysisResults.success) {
    return {
      rubricName: rubric.name,
      type: 'CODE_ANALYSIS',
      score: 0,
      maxScore: rubric.maxScore,
      percentage: 0,
      passed: false,
      feedback: `Code analysis failed: ${analysisResults.error}`,
      details: null
    };
  }
  
  const metrics = analysisResults.metrics;
  const requirements = rubric.requirements || [];
  
  // Evaluate each requirement
  const evaluations = [];
  let totalPoints = 0;
  let earnedPoints = 0;
  
  for (const req of requirements) {
    const points = req.points || 1;
    totalPoints += points;
    
    let satisfied = false;
    let feedback = '';
    
    switch (req.type) {
      case 'MUST_USE_FOR_LOOP':
        satisfied = metrics.hasForLoop;
        feedback = satisfied 
          ? `✓ Uses for loop (found ${metrics.numLoops} loop(s))`
          : '✗ Missing required for loop';
        break;
        
      case 'MUST_USE_WHILE_LOOP':
        satisfied = metrics.hasWhileLoop;
        feedback = satisfied 
          ? '✓ Uses while loop'
          : '✗ Missing required while loop';
        break;
        
      case 'MUST_USE_SWITCH_CASE':
        satisfied = metrics.hasSwitchCase;
        feedback = satisfied 
          ? '✓ Uses switch case'
          : '✗ Missing required switch case';
        break;
        
      case 'MUST_USE_IF_STATEMENT':
        satisfied = metrics.hasIfStatement;
        feedback = satisfied 
          ? '✓ Uses if statement'
          : '✗ Missing required if statement';
        break;
        
      case 'MUST_USE_FUNCTION':
        satisfied = metrics.hasFunctionDeclaration || metrics.hasArrowFunction;
        feedback = satisfied 
          ? `✓ Uses functions (${metrics.numFunctions} found)`
          : '✗ Missing required function declaration';
        break;
        
      case 'MUST_USE_CLASS':
        satisfied = metrics.hasClass;
        feedback = satisfied 
          ? `✓ Uses classes (${metrics.numClasses} found)`
          : '✗ Missing required class';
        break;
        
      case 'MUST_USE_ARRAY_METHOD':
        const requiredMethod = req.method; // e.g., "map", "filter"
        satisfied = requiredMethod 
          ? metrics.usesArrayMethods.includes(requiredMethod)
          : metrics.usesArrayMethods.length > 0;
        feedback = satisfied 
          ? `✓ Uses array method${requiredMethod ? ` (${requiredMethod})` : 's'}`
          : `✗ Missing required array method${requiredMethod ? ` (${requiredMethod})` : ''}`;
        break;
        
      case 'MIN_LOOPS':
        satisfied = metrics.numLoops >= req.min;
        feedback = satisfied 
          ? `✓ Has ${metrics.numLoops} loops (min: ${req.min})`
          : `✗ Only ${metrics.numLoops} loops, need at least ${req.min}`;
        break;
        
      case 'MIN_FUNCTIONS':
        satisfied = metrics.numFunctions >= req.min;
        feedback = satisfied 
          ? `✓ Has ${metrics.numFunctions} functions (min: ${req.min})`
          : `✗ Only ${metrics.numFunctions} functions, need at least ${req.min}`;
        break;
        
      case 'MAX_COMPLEXITY':
        satisfied = metrics.complexity <= req.max;
        feedback = satisfied 
          ? `✓ Complexity ${metrics.complexity} within limit (max: ${req.max})`
          : `✗ Complexity ${metrics.complexity} exceeds limit (max: ${req.max})`;
        break;
        
      case 'MUST_USE_ASYNC_AWAIT':
        satisfied = metrics.usesAsyncAwait;
        feedback = satisfied 
          ? '✓ Uses async/await'
          : '✗ Missing required async/await';
        break;
        
      case 'MUST_USE_DESTRUCTURING':
        satisfied = metrics.usesDestructuring;
        feedback = satisfied 
          ? '✓ Uses destructuring'
          : '✗ Missing required destructuring';
        break;
        
      default:
        feedback = `Unknown requirement type: ${req.type}`;
    }
    
    if (satisfied) {
      earnedPoints += points;
    }
    
    evaluations.push({
      requirement: req.description || req.type,
      satisfied,
      points,
      feedback
    });
  }
  
  // Calculate percentage
  const percentage = totalPoints > 0 
    ? Math.round((earnedPoints / totalPoints) * 100)
    : 0;
  
  const score = Math.round((percentage / 100) * rubric.maxScore);
  
  // Generate summary feedback
  const passedCount = evaluations.filter(e => e.satisfied).length;
  const totalCount = evaluations.length;
  
  return {
    rubricName: rubric.name,
    type: 'CODE_ANALYSIS',
    score,
    maxScore: rubric.maxScore,
    percentage,
    passed: percentage === 100,
    feedback: `Met ${passedCount}/${totalCount} code requirements`,
    details: {
      totalRequirements: totalCount,
      satisfiedRequirements: passedCount,
      evaluations,
      metrics
    }
  };
}

/**
 * Process all rubrics
 * @param {string} rubricPath - Path to rubric JSON
 * @param {object} testResults - Test execution results
 * @param {object} analysisResults - Code analysis results
 * @returns {object} All rubric results
 */
function processAllRubrics(rubricPath, testResults, analysisResults) {
  try {
    const rubricConfig = JSON.parse(fs.readFileSync(rubricPath, 'utf8'));
    const results = [];
    
    for (const rubric of rubricConfig.rubrics) {
      let result;
      
      if (rubric.type === 'OUTPUT_MATCH') {
        result = processOutputMatchRubric(rubric, testResults);
      } else if (rubric.type === 'CODE_ANALYSIS') {
        result = processCodeAnalysisRubric(rubric, analysisResults);
      } else {
        result = {
          rubricName: rubric.name,
          type: rubric.type,
          score: 0,
          maxScore: rubric.maxScore,
          percentage: 0,
          passed: false,
          feedback: `Unsupported rubric type: ${rubric.type}`,
          details: null
        };
      }
      
      results.push(result);
    }
    
    return {
      success: true,
      assignmentName: rubricConfig.assignmentName,
      totalPoints: rubricConfig.totalPoints,
      rubricResults: results
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  processOutputMatchRubric,
  processCodeAnalysisRubric,
  processAllRubrics
};
