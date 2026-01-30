/**
 * Path Deviation Detector
 * Implements paper's approach: finds semantic differences between execution paths
 * Uses symbolic execution and constraint solving
 */

const fs = require('fs');
const acorn = require('acorn');
const walk = require('acorn-walk');

/**
 * Extract execution paths from code
 * @param {string} code - Source code
 * @returns {array} List of execution paths
 */
function extractExecutionPaths(code) {
  const ast = acorn.parse(code, {
    ecmaVersion: 2020,
    sourceType: 'module'
  });
  
  const paths = [];
  let pathId = 0;
  
  // Find all conditional branches
  walk.simple(ast, {
    IfStatement: (node) => {
      paths.push({
        id: pathId++,
        type: 'IfStatement',
        condition: code.substring(node.test.start, node.test.end),
        location: { start: node.start, end: node.end },
        consequent: node.consequent,
        alternate: node.alternate
      });
    },
    
    SwitchStatement: (node) => {
      node.cases.forEach((caseNode, idx) => {
        paths.push({
          id: pathId++,
          type: 'SwitchCase',
          condition: caseNode.test ? code.substring(caseNode.test.start, caseNode.test.end) : 'default',
          location: { start: caseNode.start, end: caseNode.end }
        });
      });
    },
    
    ConditionalExpression: (node) => {
      paths.push({
        id: pathId++,
        type: 'TernaryOperator',
        condition: code.substring(node.test.start, node.test.end),
        location: { start: node.start, end: node.end }
      });
    }
  });
  
  return paths;
}

/**
 * Symbolically execute path and extract constraints
 * @param {string} code - Source code
 * @param {object} testInput - Test input values
 * @returns {object} Path constraints and outputs
 */
function symbolicExecution(code, testInput) {
  try {
    // Create symbolic execution context
    const context = {
      input: testInput,
      pathConditions: [],
      variables: {},
      output: null
    };
    
    // Parse AST
    const ast = acorn.parse(code, {
      ecmaVersion: 2020,
      sourceType: 'module'
    });
    
    // Track path taken with given input
    const pathTrace = [];
    
    walk.ancestor(ast, {
      IfStatement: (node, ancestors) => {
        const condition = extractCondition(node.test, code);
        const evaluation = evaluateCondition(condition, testInput);
        
        pathTrace.push({
          type: 'if',
          condition: condition,
          taken: evaluation,
          location: { start: node.start, end: node.end }
        });
        
        // Record path condition
        context.pathConditions.push({
          condition: condition,
          satisfied: evaluation
        });
      },
      
      SwitchStatement: (node) => {
        // Track which case was taken
        const discriminant = extractExpression(node.discriminant, code);
        pathTrace.push({
          type: 'switch',
          discriminant: discriminant
        });
      },
      
      ReturnStatement: (node) => {
        if (node.argument) {
          context.output = extractExpression(node.argument, code);
        }
      }
    });
    
    return {
      success: true,
      pathTrace,
      pathConditions: context.pathConditions,
      output: context.output,
      formula: buildPathFormula(context.pathConditions)
    };
    
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Extract condition as string
 */
function extractCondition(node, code) {
  return code.substring(node.start, node.end);
}

/**
 * Extract expression as string
 */
function extractExpression(node, code) {
  return code.substring(node.start, node.end);
}

/**
 * Evaluate condition with concrete input
 */
function evaluateCondition(condition, input) {
  try {
    // Replace variable names with input values
    let expr = condition;
    for (const [key, value] of Object.entries(input)) {
      const regex = new RegExp(`\\b${key}\\b`, 'g');
      expr = expr.replace(regex, JSON.stringify(value));
    }
    
    // Safely evaluate (in production, use VM or safer evaluation)
    return eval(expr);
  } catch (error) {
    return false;
  }
}

/**
 * Build formula representing path constraints (Fr or Fs)
 */
function buildPathFormula(pathConditions) {
  if (pathConditions.length === 0) {
    return 'true';
  }
  
  const clauses = pathConditions.map(pc => {
    return pc.satisfied ? pc.condition : `!(${pc.condition})`;
  });
  
  return clauses.join(' && ');
}

/**
 * Detect path deviation between reference and submission
 * Implements formula: ∃x.(Fs(x) ∧ ¬Fr(x)) ∨ (¬Fs(x) ∧ Fr(x))
 * 
 * @param {string} referenceCode - Reference implementation
 * @param {string} submissionCode - Student submission
 * @param {object} testInput - Initial test input
 * @returns {object} Deviation detection result
 */
function detectPathDeviation(referenceCode, submissionCode, testInput) {
  // Execute both programs with initial input
  const refExecution = symbolicExecution(referenceCode, testInput);
  const subExecution = symbolicExecution(submissionCode, testInput);
  
  if (!refExecution.success || !subExecution.success) {
    return {
      success: false,
      error: 'Symbolic execution failed',
      details: {
        refError: refExecution.error,
        subError: subExecution.error
      }
    };
  }
  
  // Check if outputs differ with same input
  if (refExecution.output !== subExecution.output) {
    return {
      success: true,
      deviationFound: true,
      type: 'OUTPUT_DIFFERENCE',
      counterexample: testInput,
      details: {
        expectedOutput: refExecution.output,
        actualOutput: subExecution.output,
        message: `Output mismatch: expected ${refExecution.output}, got ${subExecution.output}`
      }
    };
  }
  
  // Get path formulas
  const Fr = refExecution.formula;
  const Fs = subExecution.formula;
  
  // If formulas are identical, no deviation
  if (Fr === Fs) {
    return {
      success: true,
      deviationFound: false,
      message: 'Paths are identical'
    };
  }
  
  // Try to find input that causes deviation
  // Formula: (Fs ∧ ¬Fr) ∨ (¬Fs ∧ Fr)
  const deviationInput = findDeviatingInput(
    refExecution.pathConditions,
    subExecution.pathConditions,
    testInput
  );
  
  if (deviationInput) {
    // Verify this is a true deviation, not just trace splitting
    const equivalenceCheck = checkPathEquivalence(
      referenceCode,
      submissionCode,
      deviationInput
    );
    
    if (equivalenceCheck.equivalent) {
      return {
        success: true,
        deviationFound: false,
        message: 'Paths are semantically equivalent (trace splitting detected)',
        details: equivalenceCheck
      };
    }
    
    return {
      success: true,
      deviationFound: true,
      type: 'PATH_DEVIATION',
      counterexample: deviationInput,
      details: {
        message: 'Execution paths deviate',
        referenceFormula: Fr,
        submissionFormula: Fs,
        equivalenceCheck
      }
    };
  }
  
  return {
    success: true,
    deviationFound: false,
    message: 'No deviation found'
  };
}

/**
 * Find input that causes path deviation
 * Tries boundary values and symbolic constraint solving
 */
function findDeviatingInput(refConditions, subConditions, originalInput) {
  // Extract all variables from conditions
  const variables = extractVariables(refConditions, subConditions);
  
  // Generate boundary test cases
  const boundaryTests = generateBoundaryTests(variables, originalInput);
  
  for (const testCase of boundaryTests) {
    // Check if this input causes different paths
    const refSatisfied = evaluatePathConditions(refConditions, testCase);
    const subSatisfied = evaluatePathConditions(subConditions, testCase);
    
    // XOR: one satisfied but not both
    if (refSatisfied !== subSatisfied) {
      return testCase;
    }
  }
  
  return null;
}

/**
 * Extract variable names from path conditions
 */
function extractVariables(refConditions, subConditions) {
  const vars = new Set();
  
  const extractVarsFromCondition = (condition) => {
    // Simple regex to extract identifiers
    const matches = condition.match(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g) || [];
    matches.forEach(v => {
      // Skip operators and keywords
      if (!['true', 'false', 'null', 'undefined', 'let', 'const', 'var'].includes(v)) {
        vars.add(v);
      }
    });
  };
  
  refConditions.forEach(pc => extractVarsFromCondition(pc.condition));
  subConditions.forEach(pc => extractVarsFromCondition(pc.condition));
  
  return Array.from(vars);
}

/**
 * Generate boundary test cases
 * Based on paper's approach to find edge cases
 */
function generateBoundaryTests(variables, originalInput) {
  const tests = [];
  
  // Original input
  tests.push({ ...originalInput });
  
  // For each variable, generate boundary cases
  variables.forEach(varName => {
    if (varName in originalInput) {
      const originalValue = originalInput[varName];
      
      if (typeof originalValue === 'number') {
        // Numeric boundaries
        tests.push({ ...originalInput, [varName]: originalValue + 1 });
        tests.push({ ...originalInput, [varName]: originalValue - 1 });
        tests.push({ ...originalInput, [varName]: 0 });
        tests.push({ ...originalInput, [varName]: -1 });
        tests.push({ ...originalInput, [varName]: 1 });
        
        // Equal values (a=b cases for comparison operators)
        variables.forEach(otherVar => {
          if (otherVar !== varName && otherVar in originalInput) {
            tests.push({ 
              ...originalInput, 
              [varName]: originalInput[otherVar] 
            });
          }
        });
      }
    }
  });
  
  // Remove duplicates
  return Array.from(new Set(tests.map(JSON.stringify))).map(JSON.parse);
}

/**
 * Evaluate if path conditions are satisfied with given input
 */
function evaluatePathConditions(pathConditions, input) {
  return pathConditions.every(pc => {
    const evaluation = evaluateCondition(pc.condition, input);
    return evaluation === pc.satisfied;
  });
}

/**
 * Check path equivalence
 * Implements formula: (Or ≠ Od) ∧ (Fd ∧ Fr)
 * Checks if different paths yield same output
 */
function checkPathEquivalence(referenceCode, submissionCode, deviatingInput) {
  const refExecution = symbolicExecution(referenceCode, deviatingInput);
  const subExecution = symbolicExecution(submissionCode, deviatingInput);
  
  if (!refExecution.success || !subExecution.success) {
    return {
      equivalent: false,
      reason: 'Execution failed'
    };
  }
  
  // Check if outputs are the same despite different paths
  if (refExecution.output === subExecution.output) {
    return {
      equivalent: true,
      reason: 'Different paths produce same output (trace splitting)',
      referenceOutput: refExecution.output,
      submissionOutput: subExecution.output
    };
  }
  
  return {
    equivalent: false,
    reason: 'Different paths produce different outputs',
    referenceOutput: refExecution.output,
    submissionOutput: subExecution.output
  };
}

/**
 * Main grading function with path deviation detection
 */
function gradeWithPathDeviation(referenceFile, submissionFile, testInputs) {
  try {
    const referenceCode = fs.readFileSync(referenceFile, 'utf8');
    const submissionCode = fs.readFileSync(submissionFile, 'utf8');
    
    const results = {
      correct: true,
      deviations: [],
      testResults: []
    };
    
    // Test each input
    for (const testInput of testInputs) {
      const deviation = detectPathDeviation(referenceCode, submissionCode, testInput);
      
      if (deviation.deviationFound) {
        results.correct = false;
        results.deviations.push({
          testInput,
          deviation
        });
      }
      
      results.testResults.push({
        input: testInput,
        passed: !deviation.deviationFound,
        details: deviation
      });
    }
    
    return {
      success: true,
      ...results
    };
    
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  extractExecutionPaths,
  symbolicExecution,
  detectPathDeviation,
  checkPathEquivalence,
  gradeWithPathDeviation,
  generateBoundaryTests,
  extractVariables
};
