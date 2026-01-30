/**
 * JavaScript Code Analyzer
 * Uses AST (Abstract Syntax Tree) to detect code patterns
 */

const fs = require('fs');
const acorn = require('acorn');
const walk = require('acorn-walk');

function analyzeCode(filePath) {
  try {
    // Read the code file
    const code = fs.readFileSync(filePath, 'utf8');
    
    // Parse into AST
    const ast = acorn.parse(code, {
      ecmaVersion: 2020,
      sourceType: 'module'
    });
    
    // Initialize metrics
    const metrics = {
      // Loop detection
      hasForLoop: false,
      hasWhileLoop: false,
      hasDoWhileLoop: false,
      hasForOfLoop: false,
      hasForInLoop: false,
      hasForEach: false,
      
      // Conditional detection
      hasIfStatement: false,
      hasSwitchCase: false,
      hasTernary: false,
      
      // Function detection
      hasFunctionDeclaration: false,
      hasArrowFunction: false,
      hasAsyncFunction: false,
      
      // OOP detection
      hasClass: false,
      hasConstructor: false,
      hasInheritance: false,
      
      // Array methods
      usesArrayMethods: [],
      
      // Complexity metrics
      complexity: 1, // Base complexity
      numFunctions: 0,
      numClasses: 0,
      numLoops: 0,
      numConditionals: 0,
      
      // Lines of code
      loc: code.split('\\n').length,
      
      // Other patterns
      usesDestructuring: false,
      usesSpreadOperator: false,
      usesTemplateLiterals: false,
      usesPromises: false,
      usesAsyncAwait: false,
    };
    
    // Walk the AST and detect patterns
    walk.simple(ast, {
      // LOOPS
      ForStatement: () => {
        metrics.hasForLoop = true;
        metrics.numLoops++;
        metrics.complexity++;
      },
      
      WhileStatement: () => {
        metrics.hasWhileLoop = true;
        metrics.numLoops++;
        metrics.complexity++;
      },
      
      DoWhileStatement: () => {
        metrics.hasDoWhileLoop = true;
        metrics.hasWhileLoop = true; // Count as while loop
        metrics.numLoops++;
        metrics.complexity++;
      },
      
      ForOfStatement: () => {
        metrics.hasForOfLoop = true;
        metrics.hasForLoop = true; // Count as for loop
        metrics.numLoops++;
        metrics.complexity++;
      },
      
      ForInStatement: () => {
        metrics.hasForInLoop = true;
        metrics.numLoops++;
        metrics.complexity++;
      },
      
      // CONDITIONALS
      IfStatement: () => {
        metrics.hasIfStatement = true;
        metrics.numConditionals++;
        metrics.complexity++;
      },
      
      SwitchStatement: () => {
        metrics.hasSwitchCase = true;
        metrics.numConditionals++;
        metrics.complexity++;
      },
      
      ConditionalExpression: () => {
        metrics.hasTernary = true;
        metrics.complexity++;
      },
      
      // FUNCTIONS
      FunctionDeclaration: (node) => {
        metrics.hasFunctionDeclaration = true;
        metrics.numFunctions++;
        if (node.async) {
          metrics.hasAsyncFunction = true;
          metrics.usesAsyncAwait = true;
        }
      },
      
      ArrowFunctionExpression: (node) => {
        metrics.hasArrowFunction = true;
        metrics.numFunctions++;
        if (node.async) {
          metrics.hasAsyncFunction = true;
          metrics.usesAsyncAwait = true;
        }
      },
      
      // CLASSES
      ClassDeclaration: (node) => {
        metrics.hasClass = true;
        metrics.numClasses++;
        if (node.superClass) {
          metrics.hasInheritance = true;
        }
      },
      
      MethodDefinition: (node) => {
        if (node.kind === 'constructor') {
          metrics.hasConstructor = true;
        }
      },
      
      // CALL EXPRESSIONS (for array methods, forEach, etc.)
      CallExpression: (node) => {
        if (node.callee.property) {
          const method = node.callee.property.name;
          
          // Array methods
          if (['map', 'filter', 'reduce', 'find', 'some', 'every'].includes(method)) {
            if (!metrics.usesArrayMethods.includes(method)) {
              metrics.usesArrayMethods.push(method);
            }
          }
          
          // forEach
          if (method === 'forEach') {
            metrics.hasForEach = true;
          }
          
          // Promises
          if (['then', 'catch', 'finally'].includes(method)) {
            metrics.usesPromises = true;
          }
        }
        
        // new Promise
        if (node.callee.name === 'Promise') {
          metrics.usesPromises = true;
        }
      },
      
      // OTHER PATTERNS
      ObjectPattern: () => {
        metrics.usesDestructuring = true;
      },
      
      ArrayPattern: () => {
        metrics.usesDestructuring = true;
      },
      
      SpreadElement: () => {
        metrics.usesSpreadOperator = true;
      },
      
      TemplateLiteral: () => {
        metrics.usesTemplateLiterals = true;
      },
      
      AwaitExpression: () => {
        metrics.usesAsyncAwait = true;
      },
    });
    
    return {
      success: true,
      filePath,
      metrics
    };
    
  } catch (error) {
    return {
      success: false,
      filePath,
      error: error.message
    };
  }
}

// CLI usage
if (require.main === module) {
  const filePath = process.argv[2];
  
  if (!filePath) {
    console.error('Usage: node javascript-analyzer.js <file.js>');
    process.exit(1);
  }
  
  const result = analyzeCode(filePath);
  console.log(JSON.stringify(result, null, 2));
}

module.exports = { analyzeCode };
